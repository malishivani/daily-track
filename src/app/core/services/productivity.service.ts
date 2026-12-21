import { Task } from '../models/task';

import {
  TimeComparison,
  ComparisonSummary,
  ComparisonStatus
} from '../models/time-comparison';

import { Injectable } from '@angular/core';

import { Activity } from '../models/activity';

@Injectable({
  providedIn: 'root'
})
export class ProductivityService {

  constructor() {}

  // Calculate total recorded time

  getTotalSeconds(activities: Activity[]): number {

    return activities.reduce(
      (total, activity) =>
        total + activity.durationSeconds,
      0
    );

  }

  // Calculate productive time

  getProductiveSeconds(activities: Activity[]): number {

    return this.getTotalSeconds(

      activities.filter(
        activity =>
          activity.activityType === 'Productive'
      )

    );

  }

  // Calculate distraction time

  getDistractionSeconds(activities: Activity[]): number {

    return this.getTotalSeconds(

      activities.filter(
        activity =>
          activity.activityType === 'Distraction'
      )

    );

  }

  // Calculate personal time

  getPersonalSeconds(activities: Activity[]): number {

    return this.getTotalSeconds(

      activities.filter(
        activity =>
          activity.activityType === 'Personal'
      )

    );

  }

  // Calculate rest time

  getRestSeconds(activities: Activity[]): number {

    return this.getTotalSeconds(

      activities.filter(
        activity =>
          activity.activityType === 'Rest'
      )

    );

  }

  // Unclassified timer activities

  getUnclassifiedSeconds(
    activities: Activity[]
  ): number {

    return this.getTotalSeconds(

      activities.filter(
        activity => !activity.activityType
      )

    );

  }

  // Calculate percentage

  calculatePercentage(
    value: number,
    total: number
  ): number {

    if (total <= 0) {
      return 0;
    }

    return (value / total) * 100;

  }

  // Format duration

  formatDuration(seconds: number): string {

    const hours = Math.floor(seconds / 3600);

    const minutes = Math.floor(
      (seconds % 3600) / 60
    );

    const remainingSeconds = seconds % 60;

    if (hours === 0 && minutes === 0) {
      return `${remainingSeconds}s`;
    }

    return `${hours}h ${minutes}m`;

  }

  // Category-wise time calculation

  getCategoryDistribution(activities: Activity[]) {

    const categoryMap = new Map<string, number>();

    const totalSeconds =
      this.getTotalSeconds(activities);

    activities.forEach(activity => {

      const category = activity.category || 'Other';

      const previousSeconds =
        categoryMap.get(category) || 0;

      categoryMap.set(
        category,
        previousSeconds + activity.durationSeconds
      );

    });

    return Array.from(categoryMap.entries())

      .map(([category, seconds]) => ({

        category,

        seconds,

        percentage: this.calculatePercentage(
          seconds,
          totalSeconds
        )

      }))

      .sort((a, b) => b.seconds - a.seconds);

  }
  getTimeComparison(
  tasks: Task[],
  activities: Activity[]
): TimeComparison[] {

  const comparison: TimeComparison[] = [];

  const plannedTaskIds = new Set(
    tasks.map(task => task.id)
  );

  // Compare planned tasks

  tasks.forEach(task => {

    const plannedSeconds =
      task.estimatedMinutes * 60;

    const taskActivities = activities.filter(
      activity => activity.taskId === task.id
    );

    const actualSeconds =
      this.getTotalSeconds(taskActivities);

    const differenceSeconds =
      actualSeconds - plannedSeconds;

    const percentage =
      this.calculatePercentage(
        actualSeconds,
        plannedSeconds
      );

    let status: ComparisonStatus;

    if (
      task.status === 'Skipped' &&
      actualSeconds === 0
    ) {

      status = 'Skipped';

    } else if (actualSeconds === 0) {

      status = 'Not Recorded';

    } else if (actualSeconds > plannedSeconds) {

      status = 'Overtime';

    } else if (actualSeconds < plannedSeconds) {

      status = 'Under Plan';

    } else {

      status = 'On Time';

    }

    comparison.push({

      id: task.id,

      title: task.title,

      category: task.category,

      plannedSeconds,

      actualSeconds,

      differenceSeconds,

      percentage,

      status,

      isPlanned: true

    });

  });

  // Add unplanned activities and historical records
  // whose linked task is no longer in today's plan

  activities
    .filter(activity =>
      !activity.taskId ||
      !plannedTaskIds.has(activity.taskId)
    )
    .forEach(activity => {

      comparison.push({

        id: activity.id,

        title: activity.taskTitle,

        category: activity.category,

        plannedSeconds: 0,

        actualSeconds: activity.durationSeconds,

        differenceSeconds: activity.durationSeconds,

        percentage: 0,

        status: activity.taskId
          ? 'Other Date or Deleted'
          : 'Unplanned',

        isPlanned: false

      });

    });

  return comparison;

}
getComparisonSummary(
  comparisons: TimeComparison[]
): ComparisonSummary {

  const plannedTasks = comparisons.filter(
    item => item.isPlanned
  );

  const unplannedActivities = comparisons.filter(
    item => item.status === 'Unplanned'
  );

  const totalPlannedSeconds =
    plannedTasks.reduce(

      (total, item) =>
        total + item.plannedSeconds,

      0
    );

  const totalActualSeconds =
    comparisons.reduce(

      (total, item) =>
        total + item.actualSeconds,

      0
    );

  const totalOvertimeSeconds =
    plannedTasks.reduce(

      (total, item) =>
        total + Math.max(
          item.differenceSeconds,
          0
        ),

      0
    );

  const totalUnusedSeconds =
    plannedTasks.reduce(

      (total, item) =>
        total + Math.max(
          item.plannedSeconds - item.actualSeconds,
          0
        ),

      0
    );

  const totalUnplannedSeconds =
    unplannedActivities.reduce(

      (total, item) =>
        total + item.actualSeconds,

      0
    );

  const notRecordedCount =
    plannedTasks.filter(
      item => item.status === 'Not Recorded'
    ).length;

  return {

    totalPlannedSeconds,

    totalActualSeconds,

    totalOvertimeSeconds,

    totalUnusedSeconds,

    totalUnplannedSeconds,

    plannedTaskCount: plannedTasks.length,

    unplannedActivityCount:
      unplannedActivities.length,

    notRecordedCount

  };

}
formatDifference(seconds: number): string {

  if (seconds === 0) {
    return '0s';
  }

  const sign = seconds > 0 ? '+' : '−';

  return sign + this.formatDuration(
    Math.abs(seconds)
  );

}

}
