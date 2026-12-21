import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map } from 'rxjs';

import { Task, TaskStatus } from '../models/task';

@Injectable({
  providedIn: 'root'
})
export class TaskService {

  private readonly storageKey = 'dt-tasks';

  private tasksSubject = new BehaviorSubject<Task[]>(
    this.loadTasks()
  );

  readonly tasks$ = this.tasksSubject.asObservable();

  constructor() {}

  // Load saved tasks

  private loadTasks(): Task[] {

    const data = localStorage.getItem(this.storageKey);

    if (!data) {
      return [];
    }

    const tasks = JSON.parse(data);

    if (!Array.isArray(tasks)) {
      throw new Error('Invalid stored task data');
    }

    return tasks;
  }

  // Save tasks

  private saveTasks(tasks: Task[]): void {

    localStorage.setItem(
      this.storageKey,
      JSON.stringify(tasks)
    );

    this.tasksSubject.next(tasks);
  }

  // Generate local date

  getDateKey(date: Date = new Date()): string {

    const year = date.getFullYear();

    const month = String(
      date.getMonth() + 1
    ).padStart(2, '0');

    const day = String(
      date.getDate()
    ).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  // Add task

  addTask(
    task: Omit<Task, 'id' | 'createdAt' | 'completedAt'>
  ): void {

    const newTask: Task = {

      ...task,

      id: crypto.randomUUID(),

      createdAt: new Date().toISOString(),

      completedAt: task.status === 'Completed'
        ? new Date().toISOString()
        : null

    };

    const updatedTasks = [
      ...this.tasksSubject.value,
      newTask
    ];

    this.saveTasks(updatedTasks);
  }

  // Get all tasks

  getAllTasks(): Task[] {

    return this.tasksSubject.value;

  }

  // Get task by ID

  getTaskById(id: string): Task | undefined {

    return this.tasksSubject.value.find(
      task => task.id === id
    );

  }

  // Get tasks by date

  getTasksByDate(date: string): Observable<Task[]> {

    return this.tasks$.pipe(

      map(tasks =>
        tasks
          .filter(task => task.date === date)
          .sort((a, b) =>
            a.startTime.localeCompare(b.startTime)
          )
      )

    );

  }

  // Get today's tasks

  getTodayTasks(): Observable<Task[]> {

    return this.getTasksByDate(this.getDateKey());

  }

  // Update task

  updateTask(updatedTask: Task): void {

    const tasks = this.tasksSubject.value.map(task => {

      if (task.id !== updatedTask.id) {
        return task;
      }

      return {
        ...updatedTask,
        completedAt: updatedTask.status === 'Completed'
          ? task.completedAt || new Date().toISOString()
          : null
      };

    });

    this.saveTasks(tasks);
  }

  // Change task status

  updateTaskStatus(
    id: string,
    status: TaskStatus
  ): void {

    const tasks = this.tasksSubject.value.map(task => {

      if (task.id === id) {

        return {
          ...task,
          status,
          completedAt: status === 'Completed'
            ? task.completedAt || new Date().toISOString()
            : null
        };

      }

      return task;

    });

    this.saveTasks(tasks);
  }

  // Delete task

  deleteTask(id: string): void {

    const tasks = this.tasksSubject.value.filter(
      task => task.id !== id
    );

    this.saveTasks(tasks);

  }

  // Calculate completion percentage

  getCompletionPercentage(tasks: Task[]): number {

    if (tasks.length === 0) {
      return 0;
    }

    const completed = tasks.filter(
      task => task.status === 'Completed'
    ).length;

    return Math.round(
      (completed / tasks.length) * 100
    );

  }

  // Calculate total planned time

  getPlannedMinutes(tasks: Task[]): number {

    return tasks.reduce(
      (total, task) => total + task.estimatedMinutes,
      0
    );

  }

  // Calculate total actual time

  getActualMinutes(tasks: Task[]): number {

    return tasks.reduce(
      (total, task) => total + task.actualMinutes,
      0
    );

  }

  // Convert minutes into hours and minutes

  formatMinutes(minutes: number): string {

    const hours = Math.floor(minutes / 60);

    const remainingMinutes = minutes % 60;

    return `${hours}h ${remainingMinutes}m`;

  }
  updateRecordedDuration(
  taskId: string,
  totalSeconds: number
): void {

  const task = this.getTaskById(taskId);

  if (!task) {
    return;
  }

  const seconds = Math.max(0, totalSeconds);

  this.updateTask({

    ...task,

    actualSeconds: seconds,

    actualMinutes: Math.floor(seconds / 60)

  });

}

}
