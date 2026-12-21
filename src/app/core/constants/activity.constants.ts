import { ActivityType } from '../models/activity';

export const ACTIVITY_TYPES: {
  name: ActivityType;
  icon: string;
  color: string;
}[] = [

  {
    name: 'Productive',
    icon: 'bi-graph-up-arrow',
    color: '#16a34a'
  },

  {
    name: 'Distraction',
    icon: 'bi-phone',
    color: '#ef4444'
  },

  {
    name: 'Personal',
    icon: 'bi-person',
    color: '#8b5cf6'
  },

  {
    name: 'Rest',
    icon: 'bi-moon-stars',
    color: '#0ea5e9'
  }

];

export const ACTIVITY_CATEGORIES = [

  'Work',
  'Coding',
  'Learning',
  'Job Applications',
  'Interview Preparation',
  'Exercise',
  'Health',
  'Household',
  'Cooking',
  'Shopping',
  'Travel',
  'Social Media',
  'Entertainment',
  'Family Time',
  'Personal Care',
  'Meals',
  'Sleep',
  'Reading',
  'Other'

];
