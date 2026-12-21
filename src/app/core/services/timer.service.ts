import { Injectable } from "@angular/core";

import { BehaviorSubject, interval, Subscription } from "rxjs";

import { Task } from "../models/task";
import { TimerState } from "../models/timer";
import { Activity, ActivityType } from "../models/activity";
import { TaskService } from "./task.service";

@Injectable({
  providedIn: "root",
})
export class TimerService {
  private readonly timerKey = "dt-active-timer";

  private readonly historyKey = "dt-activity-history";

  private timerSubscription?: Subscription;

  private timerSubject = new BehaviorSubject<TimerState | null>(null);

  private elapsedSubject = new BehaviorSubject<number>(0);

  private historySubject = new BehaviorSubject<Activity[]>(this.loadHistory());

  readonly timerState$ = this.timerSubject.asObservable();

  readonly elapsedSeconds$ = this.elapsedSubject.asObservable();

  readonly activityHistory$ = this.historySubject.asObservable();

  constructor(private taskService: TaskService) {
    this.restoreTimer();
  }

  // Get current timer

  get currentTimer(): TimerState | null {
    return this.timerSubject.value;
  }

  // Check whether a task owns the timer

  isActiveTask(taskId: string): boolean {
    return this.currentTimer?.taskId === taskId;
  }

  // Check running state

  get isRunning(): boolean {
    return this.currentTimer?.isRunning ?? false;
  }

  // Calculate elapsed seconds

  private calculateElapsed(): number {
    const timer = this.currentTimer;

    if (!timer) {
      return 0;
    }

    if (!timer.isRunning) {
      return timer.accumulatedSeconds;
    }

    const currentSeconds = Math.max(
      0,
      Math.floor((Date.now() - timer.startTime) / 1000),
    );

    return timer.accumulatedSeconds + currentSeconds;
  }

  // Start stopwatch display

  private startCounter(): void {
    this.stopCounter();

    this.elapsedSubject.next(this.calculateElapsed());

    this.timerSubscription = interval(1000).subscribe(() => {
      this.elapsedSubject.next(this.calculateElapsed());
    });
  }

  // Stop stopwatch display

  private stopCounter(): void {
    this.timerSubscription?.unsubscribe();
  }

  // Save active timer

  private saveTimer(timer: TimerState): void {
    localStorage.setItem(this.timerKey, JSON.stringify(timer));

    this.timerSubject.next(timer);
  }

  // Start new task

  startTask(task: Task): boolean {
    if (this.currentTimer) {
      return false;
    }

    if (task.status === "Completed") {
      return false;
    }

    const timer: TimerState = {
      taskId: task.id,

      taskTitle: task.title,

      startTime: Date.now(),

      accumulatedSeconds: 0,

      isRunning: true,

      sessionStartedAt: new Date().toISOString(),
    };

    this.saveTimer(timer);

    this.taskService.updateTaskStatus(task.id, "In Progress");

    this.startCounter();

    return true;
  }

  // Pause task

  pauseTask(): void {
    const timer = this.currentTimer;

    if (!timer || !timer.isRunning) {
      return;
    }

    const elapsed = this.calculateElapsed();

    this.stopCounter();

    this.saveTimer({
      ...timer,

      accumulatedSeconds: elapsed,

      isRunning: false,
    });

    this.elapsedSubject.next(elapsed);
  }

  // Resume task

  resumeTask(): void {
    const timer = this.currentTimer;

    if (!timer || timer.isRunning) {
      return;
    }

    this.saveTimer({
      ...timer,

      startTime: Date.now(),

      isRunning: true,
    });

    this.startCounter();
  }

  // Stop without completing

  stopTask(): void {
    this.finishSession(false);
  }

  // Complete task

  completeTask(): void {
    this.finishSession(true);
  }

  // Save recorded activity

  private finishSession(completed: boolean): void {
    const timer = this.currentTimer;

    if (!timer) {
      return;
    }

    const task = this.taskService.getTaskById(timer.taskId);

    if (!task) {
      this.clearTimer();

      return;
    }

    const elapsed = this.calculateElapsed();

    const previousSeconds = task.actualSeconds ?? task.actualMinutes * 60;

    const totalSeconds = previousSeconds + elapsed;

    const endTime = new Date().toISOString();

    const activity: Activity = {
      id: crypto.randomUUID(),

      taskId: task.id,

      taskTitle: task.title,

      category: task.category,

      date: this.taskService.getDateKey(new Date(timer.sessionStartedAt)),

      startTime: timer.sessionStartedAt,

      endTime: endTime,

      durationSeconds: elapsed,

      status: completed ? "Completed" : "Stopped",

      source: "Timer",

      isPlanned: true,

      notes: "",
    };

    if (elapsed > 0) {
      this.saveActivity(activity);
    }

    this.taskService.updateTask({
      ...task,

      actualSeconds: totalSeconds,

      actualMinutes: Math.floor(totalSeconds / 60),

      status: completed ? "Completed" : "Pending",

      completedAt: completed ? endTime : null,
    });

    this.clearTimer();
  }

  // Clear active timer

  private clearTimer(): void {
    this.stopCounter();

    localStorage.removeItem(this.timerKey);

    this.timerSubject.next(null);

    this.elapsedSubject.next(0);
  }

  // Restore timer after refresh

  private restoreTimer(): void {
    const savedTimer = localStorage.getItem(this.timerKey);

    if (!savedTimer) {
      return;
    }

    let timer: TimerState;

    try {
      timer = JSON.parse(savedTimer);
    } catch {
      this.clearTimer();

      return;
    }

    if (
      !timer ||
      typeof timer.taskId !== "string" ||
      !Number.isFinite(timer.startTime) ||
      !Number.isFinite(timer.accumulatedSeconds)
    ) {
      this.clearTimer();

      return;
    }

    const task = this.taskService.getTaskById(timer.taskId);

    if (!task || task.status === "Completed") {
      this.clearTimer();

      return;
    }

    this.timerSubject.next(timer);

    this.elapsedSubject.next(this.calculateElapsed());

    if (timer.isRunning) {
      this.startCounter();
    }
  }

  // Load activity history

  private loadHistory(): Activity[] {
    const data = localStorage.getItem(this.historyKey);

    if (!data) {
      return [];
    }

    const activities = JSON.parse(data);

    if (!Array.isArray(activities)) {
      throw new Error("Invalid activity history");
    }

    return activities;
  }

  // Save activity history

  private saveActivity(activity: Activity): void {
    const updatedHistory = [activity, ...this.historySubject.value];

    localStorage.setItem(this.historyKey, JSON.stringify(updatedHistory));

    this.historySubject.next(updatedHistory);
  }

  // Format stopwatch

  formatTime(totalSeconds: number): string {
    const hours = Math.floor(totalSeconds / 3600);

    const minutes = Math.floor((totalSeconds % 3600) / 60);

    const seconds = totalSeconds % 60;

    return [
      String(hours).padStart(2, "0"),

      String(minutes).padStart(2, "0"),

      String(seconds).padStart(2, "0"),
    ].join(":");
  }
  hasTimeOverlap(
  startTime: string,
  endTime: string,
  excludeId?: string
): boolean {

  const newStart = new Date(startTime).getTime();

  const newEnd = new Date(endTime).getTime();

  const historyOverlap =
    this.historySubject.value.some(activity => {

      if (activity.id === excludeId) {
        return false;
      }

      const existingStart =
        new Date(activity.startTime).getTime();

      const existingEnd =
        new Date(activity.endTime).getTime();

      return (
        newStart < existingEnd &&
        newEnd > existingStart
      );

    });

  if (historyOverlap) {
    return true;
  }

  const activeTimer = this.currentTimer;

  if (activeTimer) {

    const activeStart = new Date(
      activeTimer.sessionStartedAt
    ).getTime();

    return (
      newStart < Date.now() &&
      newEnd > activeStart
    );

  }

  return false;

}
addManualActivity(data: {

  taskId: string;

  taskTitle: string;

  category: string;

  date: string;

  startTime: string;

  endTime: string;

  activityType: ActivityType;

  notes: string;

}): void {

  const start = new Date(
    `${data.date}T${data.startTime}`
  );

  const end = new Date(
    `${data.date}T${data.endTime}`
  );

  if (
    !Number.isFinite(start.getTime()) ||
    !Number.isFinite(end.getTime())
  ) {

    throw new Error('Invalid date or time.');

  }

  if (end <= start) {

    throw new Error(
      'End time must be after start time.'
    );

  }

  if (end.getTime() > Date.now()) {

    throw new Error(
      'You cannot record future activities.'
    );

  }

  if (
    this.hasTimeOverlap(
      start.toISOString(),
      end.toISOString()
    )
  ) {

    throw new Error(
      'Another activity already exists during this time.'
    );

  }

  const durationSeconds = Math.floor(
    (end.getTime() - start.getTime()) / 1000
  );

  const linkedTask = data.taskId
    ? this.taskService.getTaskById(data.taskId)
    : undefined;

  if (data.taskId && !linkedTask) {

    throw new Error(
      'The selected task no longer exists.'
    );

  }

  if (linkedTask && linkedTask.date !== data.date) {

    throw new Error(
      'Select a task from the chosen date.'
    );

  }

  const activity: Activity = {

    id: crypto.randomUUID(),

    taskId: data.taskId || '',

    taskTitle: data.taskTitle.trim(),

    category: data.category,

    date: data.date,

    startTime: start.toISOString(),

    endTime: end.toISOString(),

    durationSeconds,

    status: 'Completed',

    activityType: data.activityType,

    source: 'Manual',

    notes: data.notes.trim(),

    isPlanned: !!data.taskId

  };

  this.saveActivity(activity);

  if (linkedTask) {

    const previousSeconds =
      linkedTask.actualSeconds ??
      (linkedTask.actualMinutes * 60);

    const totalSeconds =
      previousSeconds + durationSeconds;

    this.taskService.updateTask({

      ...linkedTask,

      actualSeconds: totalSeconds,

      actualMinutes: Math.floor(
        totalSeconds / 60
      )

    });

  }

}
updateActivityType(
  activityId: string,
  activityType: ActivityType
): void {

  const updatedHistory =
    this.historySubject.value.map(activity => {

      if (activity.id === activityId) {

        return {
          ...activity,
          activityType
        };

      }

      return activity;

    });

  localStorage.setItem(
    this.historyKey,
    JSON.stringify(updatedHistory)
  );

  this.historySubject.next(updatedHistory);

}

getActivityById(
  activityId: string
): Activity | undefined {

  return this.historySubject.value.find(
    activity => activity.id === activityId
  );

}
private updateActivityHistory(
  updatedHistory: Activity[],
  taskId: string
): void {

  const previousHistory = this.historySubject.value;

  localStorage.setItem(
    this.historyKey,
    JSON.stringify(updatedHistory)
  );

  try {

    if (taskId) {

      const totalSeconds = updatedHistory

        .filter(activity =>
          activity.taskId === taskId
        )

        .reduce(
          (total, activity) =>
            total + activity.durationSeconds,
          0
        );

      this.taskService.updateRecordedDuration(
        taskId,
        totalSeconds
      );

    }

  } catch (error) {

    localStorage.setItem(
      this.historyKey,
      JSON.stringify(previousHistory)
    );

    throw error;

  }

  this.historySubject.next(updatedHistory);

}
updateActivity(
  activityId: string,
  data: {
    taskTitle: string;
    category: string;
    date: string;
    startTime: string;
    endTime: string;
    activityType?: ActivityType;
    notes: string;
  }
): void {

  const existingActivity =
    this.getActivityById(activityId);

  if (!existingActivity) {

    throw new Error(
      'Activity record was not found.'
    );

  }

  if (
    existingActivity.taskId &&
    this.isActiveTask(existingActivity.taskId)
  ) {

    throw new Error(
      'Stop the active timer before editing this activity.'
    );

  }

  if (!data.taskTitle.trim()) {

    throw new Error(
      'Please enter an activity name.'
    );

  }

  const start = new Date(
    `${data.date}T${data.startTime}`
  );

  const end = new Date(
    `${data.date}T${data.endTime}`
  );

  if (
    !Number.isFinite(start.getTime()) ||
    !Number.isFinite(end.getTime())
  ) {

    throw new Error(
      'Please enter a valid date and time.'
    );

  }

  if (end <= start) {

    throw new Error(
      'End time must be after start time.'
    );

  }

  if (end.getTime() > Date.now()) {

    throw new Error(
      'Future activities are not allowed.'
    );

  }

  // Check overlapping activity

  if (

    this.hasTimeOverlap(

      start.toISOString(),

      end.toISOString(),

      activityId

    )

  ) {

    throw new Error(
      'Another activity already exists during this time.'
    );

  }

  // Check linked task date

  if (existingActivity.taskId) {

    const linkedTask =
      this.taskService.getTaskById(
        existingActivity.taskId
      );

    if (
      linkedTask &&
      linkedTask.date !== data.date &&
      existingActivity.date !== data.date
    ) {

      throw new Error(
        'Linked activity date must match its planned task.'
      );

    }

  }

  // Calculate original elapsed time

  const originalStart =
    new Date(existingActivity.startTime).getTime();

  const originalEnd =
    new Date(existingActivity.endTime).getTime();

  const originalDuration = Math.floor(
    (originalEnd - originalStart) / 1000
  );

  // Preserve paused time

  const pausedSeconds = Math.max(
    originalDuration -
      existingActivity.durationSeconds,
    0
  );

  // Calculate updated duration

  const updatedDuration = Math.floor(
    (end.getTime() - start.getTime()) / 1000
  );

  if (updatedDuration <= pausedSeconds) {

    throw new Error(
      'Activity duration must exceed its recorded pause time.'
    );

  }

  const actualDuration =
    updatedDuration - pausedSeconds;

  const updatedActivity: Activity = {

    ...existingActivity,

    taskTitle: data.taskTitle.trim(),

    category: data.category,

    date: data.date,

    startTime: start.toISOString(),

    endTime: end.toISOString(),

    durationSeconds: actualDuration,

    activityType: data.activityType,

    notes: data.notes.trim()

  };

  const updatedHistory =
    this.historySubject.value.map(activity =>

      activity.id === activityId
        ? updatedActivity
        : activity

    );

  this.updateActivityHistory(

    updatedHistory,

    existingActivity.taskId

  );

}

deleteActivity(activityId: string): void {

  const existingActivity =
    this.getActivityById(activityId);

  if (!existingActivity) {

    throw new Error(
      'Activity record was not found.'
    );

  }

  // Prevent deleting records for an active timer

  if (
    existingActivity.taskId &&
    this.isActiveTask(existingActivity.taskId)
  ) {

    throw new Error(
      'Stop the active timer before deleting this activity.'
    );

  }

  const updatedHistory =
    this.historySubject.value.filter(

      activity => activity.id !== activityId

    );

  this.updateActivityHistory(

    updatedHistory,

    existingActivity.taskId

  );

}
}
