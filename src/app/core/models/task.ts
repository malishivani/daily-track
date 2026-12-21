export type TaskPriority =
  'Low' |
  'Medium' |
  'High' |
  'Urgent';

export type TaskStatus =
  'Pending' |
  'In Progress' |
  'Completed' |
  'Skipped';

export type RepeatType =
  'None' |
  'Daily' |
  'Weekly' |
  'Monthly';

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {

  id: string;

  title: string;

  description: string;

  category: string;

  priority: TaskPriority;

  status: TaskStatus;

  date: string;

  startTime: string;

  endTime: string;

  estimatedMinutes: number;

  actualMinutes: number;

  actualSeconds?: number;

  repeat: RepeatType;

  subtasks: SubTask[];

  notes: string;

  createdAt: string;

  completedAt: string | null;

}
