export type ActivityType =
  'Productive' |
  'Distraction' |
  'Personal' |
  'Rest';

export type ActivitySource =
  'Timer' |
  'Manual';

export interface Activity {

  id: string;

  taskId: string;

  taskTitle: string;

  category: string;

  date: string;

  startTime: string;

  endTime: string;

  durationSeconds: number;

  status: 'Stopped' | 'Completed';

  activityType?: ActivityType;

  source?: ActivitySource;

  notes?: string;

  isPlanned?: boolean;

}
