import {
  Component,
  OnInit,
  OnDestroy,
  ViewChild,
  ElementRef
} from '@angular/core';

import { Subscription, combineLatest  } from 'rxjs';

import { Activity , ActivityType} from '../../core/models/activity';

import { TimerService } from
  '../../core/services/timer.service';

import { TaskService } from
  '../../core/services/task.service';
  import { ProductivityService } from
  '../../core/services/productivity.service';

import { ACTIVITY_TYPES } from
  '../../core/constants/activity.constants';

import { Task } from '../../core/models/task';

import {
  TimeComparison,
  ComparisonSummary
} from '../../core/models/time-comparison';

@Component({
  selector: 'app-activity-recorder',
  templateUrl: './activity-recorder.component.html',
  styleUrls: ['./activity-recorder.component.css']
})
export class ActivityRecorderComponent
  implements OnInit, OnDestroy {

    allTasks: Task[] = [];

selectedDateTasks: Task[] = [];

timeComparisons: TimeComparison[] = [];

comparisonSummary: ComparisonSummary = {

  totalPlannedSeconds: 0,

  totalActualSeconds: 0,

  totalOvertimeSeconds: 0,

  totalUnusedSeconds: 0,

  totalUnplannedSeconds: 0,

  plannedTaskCount: 0,

  unplannedActivityCount: 0,

  notRecordedCount: 0

};


  selectedDate = '';

  searchText = '';

  selectedStatus = 'All';

  allActivities: Activity[] = [];

  dailyActivities: Activity[] = [];

  filteredActivities: Activity[] = [];

  totalSeconds = 0;

  totalSessions = 0;

  completedSessions = 0;

  stoppedSessions = 0;

  uniqueTasks = 0;

  private activitySubscription?: Subscription;
  activityTypes = ACTIVITY_TYPES;

selectedActivityType = 'All';

selectedSource = 'All';

productiveSeconds = 0;

distractionSeconds = 0;

personalSeconds = 0;

restSeconds = 0;

unclassifiedSeconds = 0;

productivePercentage = 0;

distractionPercentage = 0;

personalPercentage = 0;

restPercentage = 0;

unclassifiedPercentage = 0;

categoryDistribution: {
  category: string;
  seconds: number;
  percentage: number;
}[] = [];

selectedActivity: Activity | null = null;

showDeleteConfirm = false;

deleteError = '';

successMessage = '';

private messageTimer?: ReturnType<typeof setTimeout>;

constructor(
  public timerService: TimerService,
  private taskService: TaskService,
  public productivityService: ProductivityService
) {}

@ViewChild('deleteDialog')
set deleteDialog(
  element: ElementRef<HTMLDialogElement> | undefined
) {

  if (element && !element.nativeElement.open) {

    element.nativeElement.showModal();

  }

}

  ngOnInit(): void {

    this.selectedDate =
      this.taskService.getDateKey();

    this.loadActivities();

  }

  // Load activity history

  loadActivities(): void {

  this.activitySubscription = combineLatest([

    this.timerService.activityHistory$,

    this.taskService.tasks$

  ]).subscribe(([activities, tasks]) => {

    this.allActivities = activities;

    this.allTasks = tasks;

    this.updateDailyActivities();

  });

}
confirmDeleteActivity(activity: Activity): void {

  this.selectedActivity = activity;

  this.deleteError = '';

  this.showDeleteConfirm = true;

}

cancelDeleteActivity(): void {

  this.selectedActivity = null;

  this.deleteError = '';

  this.showDeleteConfirm = false;

}

deleteActivity(): void {

  if (!this.selectedActivity) {
    return;
  }

  try {

    this.timerService.deleteActivity(
      this.selectedActivity.id
    );

    this.cancelDeleteActivity();

    this.showSuccessMessage(
      'Activity deleted successfully.'
    );

  } catch (error) {

    this.deleteError =
      error instanceof Error
        ? error.message
        : 'Unable to delete activity.';

  }

}
showSuccessMessage(message: string): void {

  this.successMessage = message;

  clearTimeout(this.messageTimer);

  this.messageTimer = setTimeout(() => {

    this.successMessage = '';

  }, 3000);

}
onActivityUpdated(date: string): void {

  this.onDateChange(date);

  this.showSuccessMessage(
    'Activity updated successfully.'
  );

}

  calculateProductivity(): void {

  const activities = this.dailyActivities;

  const service = this.productivityService;

  this.productiveSeconds =
    service.getProductiveSeconds(activities);

  this.distractionSeconds =
    service.getDistractionSeconds(activities);

  this.personalSeconds =
    service.getPersonalSeconds(activities);

  this.restSeconds =
    service.getRestSeconds(activities);

  this.unclassifiedSeconds =
    service.getUnclassifiedSeconds(activities);

  this.productivePercentage =
    service.calculatePercentage(
      this.productiveSeconds,
      this.totalSeconds
    );

  this.distractionPercentage =
    service.calculatePercentage(
      this.distractionSeconds,
      this.totalSeconds
    );

  this.personalPercentage =
    service.calculatePercentage(
      this.personalSeconds,
      this.totalSeconds
    );

  this.restPercentage =
    service.calculatePercentage(
      this.restSeconds,
      this.totalSeconds
    );

  this.unclassifiedPercentage =
    service.calculatePercentage(
      this.unclassifiedSeconds,
      this.totalSeconds
    );

  this.categoryDistribution =
    service.getCategoryDistribution(activities);

}
getComparisonWidth(percentage: number): number {

  return Math.min(
    Math.max(percentage, 0),
    100
  );

}

  // Filter records by selected date

updateDailyActivities(): void {

  this.dailyActivities =
    this.allActivities

      .filter(activity =>
        activity.date === this.selectedDate
      )

      .sort((a, b) =>

        new Date(b.startTime).getTime() -
        new Date(a.startTime).getTime()

      );

  this.calculateSummary();

  this.calculateProductivity();

  this.calculateTimeComparison();

  this.applyFilters();

}
  // Calculate summary

  calculateSummary(): void {

    this.totalSessions =
      this.dailyActivities.length;

    this.completedSessions =
      this.dailyActivities.filter(
        activity => activity.status === 'Completed'
      ).length;

    this.stoppedSessions =
      this.dailyActivities.filter(
        activity => activity.status === 'Stopped'
      ).length;

    this.totalSeconds =
      this.dailyActivities.reduce(
        (total, activity) =>
          total + activity.durationSeconds,
        0
      );

 this.uniqueTasks = new Set(

  this.dailyActivities
    .filter(activity => !!activity.taskId)
    .map(activity => activity.taskId)

).size;
  }

  // Search and filter

 applyFilters(): void {

  const search =
    this.searchText.trim().toLowerCase();

  this.filteredActivities =
    this.dailyActivities.filter(activity => {

      const matchesSearch =

        activity.taskTitle
          .toLowerCase()
          .includes(search) ||

        activity.category
          .toLowerCase()
          .includes(search);

      const matchesStatus =

        this.selectedStatus === 'All' ||

        activity.status === this.selectedStatus;

      const matchesType =

        this.selectedActivityType === 'All' ||

        (
          this.selectedActivityType === 'Unclassified' &&
          !activity.activityType
        ) ||

        activity.activityType ===
          this.selectedActivityType;

      const matchesSource =

        this.selectedSource === 'All' ||

        (activity.source || 'Timer') ===
          this.selectedSource;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesType &&
        matchesSource
      );

    });

}

  // Previous date

  previousDate(): void {

    if (!this.selectedDate) return;

    const date = new Date(
      `${this.selectedDate}T00:00:00`
    );

    date.setDate(date.getDate() - 1);

    this.selectedDate =
      this.taskService.getDateKey(date);

    this.updateDailyActivities();

  }

  // Next date

  nextDate(): void {

    if (!this.selectedDate) return;

    const date = new Date(
      `${this.selectedDate}T00:00:00`
    );

    date.setDate(date.getDate() + 1);

    this.selectedDate =
      this.taskService.getDateKey(date);

    this.updateDailyActivities();

  }

  // Return to today

  goToToday(): void {

    this.selectedDate =
      this.taskService.getDateKey();

    this.updateDailyActivities();

  }

  // Date picker change

  onDateChange(date: string): void {

    this.selectedDate =
      date || this.taskService.getDateKey();

    this.updateDailyActivities();

  }

  // Reset filters

resetFilters(): void {

  this.searchText = '';

  this.selectedStatus = 'All';

  this.selectedActivityType = 'All';

  this.selectedSource = 'All';

  this.applyFilters();

}
changeActivityType(
  activityId: string,
  type: ActivityType
): void {

  this.timerService.updateActivityType(
    activityId,
    type
  );

}

  // Format time

  formatDuration(seconds: number): string {

    return this.timerService.formatTime(seconds);

  }

  // Calculate paused time

  getPausedTime(activity: Activity): number {

    const start =
      new Date(activity.startTime).getTime();

    const end =
      new Date(activity.endTime).getTime();

    const totalSeconds =
      Math.floor((end - start) / 1000);

    return Math.max(
      totalSeconds - activity.durationSeconds,
      0
    );

  }

  // Track activity records

  trackByActivityId(
    index: number,
    activity: Activity
  ): string {

    return activity.id;

  }
  getComparisonClass(status: string): string {

  switch (status) {

    case 'On Time':
      return 'comparison-ontime';

    case 'Under Plan':
      return 'comparison-under';

    case 'Overtime':
      return 'comparison-over';

    case 'Not Recorded':
      return 'comparison-pending';

    case 'Unplanned':
      return 'comparison-unplanned';

    case 'Skipped':
      return 'comparison-skipped';

    default:
      return 'comparison-other';

  }

}



  calculateTimeComparison(): void {

  this.selectedDateTasks =
    this.allTasks

      .filter(task =>
        task.date === this.selectedDate
      )

      .sort((a, b) =>
        a.startTime.localeCompare(b.startTime)
      );

  this.timeComparisons =
    this.productivityService.getTimeComparison(

      this.selectedDateTasks,

      this.dailyActivities

    );

  this.comparisonSummary =
    this.productivityService.getComparisonSummary(
      this.timeComparisons
    );

}
isComparisonOverdue(item: TimeComparison): boolean {

  if (!item.isPlanned) {
    return false;
  }

  const task = this.selectedDateTasks.find(
    task => task.id === item.id
  );

  if (
    !task ||
    !task.endTime ||
    task.status === 'Completed' ||
    task.status === 'Skipped'
  ) {
    return false;
  }

  const endDate = new Date(
    `${task.date}T${task.endTime}`
  );

  return endDate.getTime() < Date.now();

}

 ngOnDestroy(): void {

  this.activitySubscription?.unsubscribe();

  clearTimeout(this.messageTimer);

}

}
