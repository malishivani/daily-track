import { Injectable, inject } from '@angular/core';
import { combineLatest, timer, map } from 'rxjs';
import { TaskService } from './task.service';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {

  private taskService = inject(TaskService);

  notifications$ = combineLatest([
    this.taskService.tasks$,
    timer(0, 30000)
  ]).pipe(

    map(([tasks]) => {

      const notifications: string[] = [];

      const now = new Date();

      const today = this.taskService.getDateKey();

      tasks.forEach(task => {

        if (
          task.status === 'Completed' ||
          task.status === 'Skipped'
        ) return;

        const start = new Date(
          `${task.date}T${task.startTime}`
        );

        const end = new Date(
          `${task.date}T${task.endTime}`
        );

        const minutes =
          (start.getTime() - now.getTime()) / 60000;

        if (
          minutes > 0 &&
          minutes <= 15 &&
          task.status === 'Pending'
        ) {

          notifications.push(
            `⏰ ${task.title} starts in ${Math.ceil(minutes)} minutes`
          );

        }

        if (end < now) {

          notifications.push(
            `🔴 ${task.title} is overdue`
          );

        }

      });

      if (
        now.getHours() >= 7 &&
        now.getHours() < 11 &&
        !tasks.some(task => task.date === today)
      ) {

        notifications.push(
          '🌅 Plan your tasks for today.'
        );

      }

      if (
        now.getHours() >= 20 &&
        !localStorage.getItem(`dt-journal-${today}`)
      ) {

        notifications.push(
          '🌙 Complete your daily journal.'
        );

      }

      return notifications;

    })

  );

}
