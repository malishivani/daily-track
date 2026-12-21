import {
  TaskPriority,
  TaskStatus,
  RepeatType
} from '../models/task';

export const TASK_PRIORITIES: TaskPriority[] = [
  'Low',
  'Medium',
  'High',
  'Urgent'
];

export const TASK_STATUSES: TaskStatus[] = [
  'Pending',
  'In Progress',
  'Completed',
  'Skipped'
];

export const REPEAT_OPTIONS: RepeatType[] = [
  'None',
  'Daily',
  'Weekly',
  'Monthly'
];

export const TASK_CATEGORIES = [
  {
    name: 'Work',
    icon: 'bi-briefcase',
    color: '#6366f1'
  },
  {
    name: 'Learning',
    icon: 'bi-book',
    color: '#8b5cf6'
  },
  {
    name: 'Coding',
    icon: 'bi-code-slash',
    color: '#0ea5e9'
  },
  {
    name: 'Job Applications',
    icon: 'bi-person-workspace',
    color: '#2563eb'
  },
  {
    name: 'Health',
    icon: 'bi-heart-pulse',
    color: '#16a34a'
  },
  {
    name: 'Exercise',
    icon: 'bi-activity',
    color: '#10b981'
  },
  {
    name: 'Personal',
    icon: 'bi-person',
    color: '#ec4899'
  },
  {
    name: 'Household',
    icon: 'bi-house',
    color: '#f59e0b'
  },
  {
    name: 'Entertainment',
    icon: 'bi-controller',
    color: '#ef4444'
  },
  {
    name: 'Self Care',
    icon: 'bi-flower1',
    color: '#14b8a6'
  },
  {
    name: 'Other',
    icon: 'bi-three-dots',
    color: '#64748b'
  }
];
