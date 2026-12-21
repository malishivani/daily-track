import { MenuGroup } from '../models/menu';

export const SIDEBAR_MENU: MenuGroup[] = [
  {
    category: 'Overview',
    items: [
      {
        title: 'Dashboard',
        icon: 'bi-grid-1x2-fill',
        route: '/dashboard'
      }
    ]
  },
  {
    category: 'Planning',
    items: [
      {
        title: 'Daily Planner',
        icon: 'bi-list-task',
        route: '/planner'
      },
      {
        title: 'Activity Recorder',
        icon: 'bi-stopwatch',
        route: '/activity-recorder'
      },
      {
        title: 'Calendar',
        icon: 'bi-calendar3',
        route: '/calendar'
      }
    ]
  },
  {
    category: 'Personal Growth',
    items: [
      {
        title: 'My Goals',
        icon: 'bi-bullseye',
        route: '/goals'
      },
      {
        title: 'Surprise Goal',
        icon: 'bi-gift',
        route: '/surprise-goal'
      },
      {
        title: 'Habit Tracker',
        icon: 'bi-check2-square',
        route: '/habits'
      },
      {
        title: 'Challenges',
        icon: 'bi-trophy',
        route: '/challenges'
      }
    ]
  },
  {
    category: 'Lifestyle',
    items: [
      {
        title: 'Health Tracker',
        icon: 'bi-heart-pulse',
        route: '/health'
      },
      {
        title: 'Career Tracker',
        icon: 'bi-briefcase',
        route: '/career'
      },
      {
        title: 'My Journal',
        icon: 'bi-journal-text',
        route: '/journal'
      }
    ]
  },
  {
    category: 'Insights',
    items: [
      {
        title: 'Reports',
        icon: 'bi-bar-chart-line',
        route: '/reports'
      },
      {
        title: 'Settings',
        icon: 'bi-gear',
        route: '/settings'
      }
    ]
  }
];
