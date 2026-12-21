export interface TimerState {

  taskId: string;

  taskTitle: string;

  startTime: number;

  accumulatedSeconds: number;

  isRunning: boolean;

  sessionStartedAt: string;

}
