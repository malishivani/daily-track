import { Component, Input } from '@angular/core';

import { Task } from '../../../core/models/task';

import { TaskService } from
  '../../../core/services/task.service';

import { TaskModalService } from
  '../../../core/services/task-modal.service';

import { TimerService } from
  '../../../core/services/timer.service';

@Component({
  selector: 'app-task-card',
  templateUrl: './task-card.component.html',
  styleUrls: ['./task-card.component.css']
})
export class TaskCardComponent {

  @Input() task!: Task;

  showDetails = false;

  showDeleteConfirm = false;

  constructor(
    private taskService: TaskService,
    private taskModalService: TaskModalService,
    public timerService: TimerService
  ) {}

  // Check active task

  get isActiveTask(): boolean {

    return this.timerService.isActiveTask(
      this.task.id
    );

  }

  // Check another active task

  get anotherTaskActive(): boolean {

    return !!this.timerService.currentTimer &&
      !this.isActiveTask;

  }

  // Check running timer

  get isRunning(): boolean {

    return this.isActiveTask &&
      this.timerService.isRunning;

  }

  // Check paused timer

  get isPaused(): boolean {

    return this.isActiveTask &&
      !this.timerService.isRunning;

  }

  // Start task

  startTask(): void {

    if (
      this.anotherTaskActive ||
      this.task.status === 'Completed' ||
      this.task.status === 'Skipped'
    ) {
      return;
    }

    this.showDeleteConfirm = false;

    this.timerService.startTask(this.task);

  }

  // Pause task

  pauseTask(): void {

    if (this.isActiveTask) {
      this.timerService.pauseTask();
    }

  }

  // Resume task

  resumeTask(): void {

    if (this.isActiveTask) {
      this.timerService.resumeTask();
    }

  }

  // Stop task

  stopTask(): void {

    if (this.isActiveTask) {
      this.timerService.stopTask();
    }

  }

  // Complete task

  completeTask(): void {

    if (this.isActiveTask) {

      this.timerService.completeTask();

    } else {

      this.taskService.updateTaskStatus(
        this.task.id,
        'Completed'
      );

    }

  }

  // Complete or reopen using checkbox

  toggleComplete(): void {

    if (this.task.status === 'Completed') {

      this.taskService.updateTaskStatus(
        this.task.id,
        'Pending'
      );

      return;
    }

    this.completeTask();

  }

  // Edit task

  editTask(): void {

    if (this.isActiveTask) {
      return;
    }

    this.taskModalService.openEditTask(this.task);

  }

  // Delete confirmation

  confirmDelete(): void {

    if (this.isActiveTask) {
      return;
    }

    this.showDeleteConfirm = true;

  }

  cancelDelete(): void {

    this.showDeleteConfirm = false;

  }

  deleteTask(): void {

    if (this.isActiveTask) {
      return;
    }

    this.taskService.deleteTask(this.task.id);

    this.showDeleteConfirm = false;

  }

  // Expand task details

  toggleDetails(): void {

    this.showDetails = !this.showDetails;

  }

  // Update subtasks

  toggleSubtask(index: number): void {

    const updatedSubtasks = this.task.subtasks.map(
      (subtask, i) => {

        if (i === index) {

          return {
            ...subtask,
            completed: !subtask.completed
          };

        }

        return subtask;

      }
    );

    this.taskService.updateTask({

      ...this.task,

      subtasks: updatedSubtasks

    });

  }

  // Completed subtasks

  get completedSubtasks(): number {

    return this.task.subtasks.filter(
      subtask => subtask.completed
    ).length;

  }

  // Overdue task

  get isOverdue(): boolean {

    if (
      this.task.status === 'Completed' ||
      this.task.status === 'Skipped' ||
      !this.task.endTime
    ) {
      return false;
    }

    const endDate = new Date(
      `${this.task.date}T${this.task.endTime}`
    );

    return endDate.getTime() < Date.now();

  }

  // Planned duration

  get duration(): string {

    return this.taskService.formatMinutes(
      this.task.estimatedMinutes
    );

  }

  // Previously recorded duration

  get recordedSeconds(): number {

    return this.task.actualSeconds ??
      (this.task.actualMinutes * 60);

  }

  get recordedTime(): string {

    return this.timerService.formatTime(
      this.recordedSeconds
    );

  }

  // Convert time to 12-hour format

  formatTime(time: string): string {

    if (!time) return '';

    const [hours, minutes] =
      time.split(':').map(Number);

    const period = hours >= 12 ? 'PM' : 'AM';

    const formattedHours = hours % 12 || 12;

    return `${formattedHours}:${String(minutes)
      .padStart(2, '0')} ${period}`;

  }

}
