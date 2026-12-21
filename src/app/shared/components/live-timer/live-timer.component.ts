import { Component, inject } from '@angular/core';

import { combineLatest, map } from 'rxjs';

import { TimerService } from
  '../../../core/services/timer.service';

import { TaskService } from
  '../../../core/services/task.service';

@Component({
  selector: 'app-live-timer',
  templateUrl: './live-timer.component.html',
  styleUrls: ['./live-timer.component.css']
})
export class LiveTimerComponent {

  public timerService = inject(TimerService);

  private taskService = inject(TaskService);

  liveTimer$ = combineLatest([

    this.timerService.timerState$,

    this.timerService.elapsedSeconds$,

    this.taskService.tasks$

  ]).pipe(

    map(([timer, elapsedSeconds, tasks]) => {

      if (!timer) {
        return null;
      }

      const task = tasks.find(
        item => item.id === timer.taskId
      );

      if (!task) {
        return null;
      }

      // Planned duration in seconds

      const plannedSeconds =
        task.estimatedMinutes * 60;

      // Previous recorded sessions

      const previousSeconds =
        task.actualSeconds ??
        (task.actualMinutes * 60);

      // Total actual time

      const actualSeconds =
        previousSeconds + elapsedSeconds;

      // Remaining duration

      const remainingSeconds = Math.max(
        plannedSeconds - actualSeconds,
        0
      );

      // Overtime duration

      const overtimeSeconds = Math.max(
        actualSeconds - plannedSeconds,
        0
      );

      // Progress percentage

      const percentage =
        plannedSeconds > 0
          ? Math.floor(
              (actualSeconds / plannedSeconds) * 100
            )
          : 0;

      return {

        taskId: task.id,

        taskTitle: task.title,

        category: task.category,

        priority: task.priority,

        isRunning: timer.isRunning,

        sessionTime:
          this.timerService.formatTime(elapsedSeconds),

        plannedTime:
          this.timerService.formatTime(plannedSeconds),

        actualTime:
          this.timerService.formatTime(actualSeconds),

        remainingTime:
          this.timerService.formatTime(remainingSeconds),

        overtimeTime:
          this.timerService.formatTime(overtimeSeconds),

        isOvertime: overtimeSeconds > 0,

        percentage,

        progressWidth: Math.min(percentage, 100)

      };

    })

  );

  pauseTask(): void {

    this.timerService.pauseTask();

  }

  resumeTask(): void {

    this.timerService.resumeTask();

  }

  stopTask(): void {

    this.timerService.stopTask();

  }

  completeTask(): void {

    this.timerService.completeTask();

  }

}
