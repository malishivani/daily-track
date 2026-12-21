import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { TaskModalService } from
  '../../core/services/task-modal.service';

import {
  Subscription,
  timer,
  map,
  distinctUntilChanged,
  switchMap
} from 'rxjs';

import { TaskService } from '../../core/services/task.service';
import { Task } from '../../core/models/task';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit, OnDestroy {
  selectedFilter = 'All';

taskFilters = [
  'All',
  'Pending',
  'In Progress',
  'Completed',
  'Skipped'
];

  todayTasks: Task[] = [];

  totalTasks = 0;
  completedTasks = 0;
  pendingTasks = 0;
  inProgressTasks = 0;
  skippedTasks = 0;

  completionPercentage = 0;

  plannedTime = '0h 0m';
  actualTime = '0h 0m';

  private taskSubscription?: Subscription;

  constructor(
  private taskService: TaskService,
  private router: Router,
  private taskModalService: TaskModalService
) {}

  ngOnInit(): void {

    this.loadDashboardData();

  }

  loadDashboardData(): void {

    this.taskSubscription = timer(0, 30000).pipe(

      map(() => this.taskService.getDateKey()),

      distinctUntilChanged(),

      switchMap(date =>
        this.taskService.getTasksByDate(date)
      )

    ).subscribe(tasks => {

      this.todayTasks = tasks;

      this.calculateStatistics();

    });

  }

  calculateStatistics(): void {

    this.totalTasks = this.todayTasks.length;

    this.completedTasks = this.todayTasks.filter(
      task => task.status === 'Completed'
    ).length;

    this.pendingTasks = this.todayTasks.filter(
      task => task.status === 'Pending'
    ).length;

    this.inProgressTasks = this.todayTasks.filter(
      task => task.status === 'In Progress'
    ).length;

    this.skippedTasks = this.todayTasks.filter(
      task => task.status === 'Skipped'
    ).length;

    this.completionPercentage =
      this.taskService.getCompletionPercentage(
        this.todayTasks
      );

    const plannedMinutes =
      this.taskService.getPlannedMinutes(
        this.todayTasks
      );

    const actualMinutes =
      this.taskService.getActualMinutes(
        this.todayTasks
      );

    this.plannedTime =
      this.taskService.formatMinutes(plannedMinutes);

    this.actualTime =
      this.taskService.formatMinutes(actualMinutes);

  }

  get progressMessage(): string {

    if (this.totalTasks === 0) {
      return 'Start your day by planning your first task.';
    }

    if (this.completedTasks === this.totalTasks) {
      return 'Excellent! You completed all your tasks today.';
    }

    if (this.completionPercentage >= 75) {
      return 'Almost there! Keep going.';
    }

    if (this.completionPercentage >= 50) {
      return 'Halfway there. You are making good progress!';
    }

    if (this.completionPercentage > 0) {
      return 'Every small step counts. Keep moving forward.';
    }

    return 'Your tasks are ready. Choose one to get started.';

  }

addTask(): void {

  this.taskModalService.openAddTask();

}
get filteredTasks(): Task[] {

  if (this.selectedFilter === 'All') {
    return this.todayTasks;
  }

  return this.todayTasks.filter(
    task => task.status === this.selectedFilter
  );

}

changeFilter(filter: string): void {

  this.selectedFilter = filter;

}

trackByTaskId(index: number, task: Task): string {

  return task.id;

}

  ngOnDestroy(): void {

    this.taskSubscription?.unsubscribe();

  }

}
