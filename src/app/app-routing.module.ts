import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'welcome',
    pathMatch: 'full'
  },
  {
    path: 'welcome',
    loadChildren: () =>
      import('./features/welcome/welcome.module')
        .then(m => m.WelcomeModule)
  },
  {
    path: '',
    component: MainLayoutComponent,
    children: [
      {
        path: 'dashboard',
        loadChildren: () =>
          import('./features/dashboard/dashboard.module')
            .then(m => m.DashboardModule)
      },
      {
        path: 'planner',
        loadChildren: () =>
          import('./features/planner/planner.module')
            .then(m => m.PlannerModule)
      },
      {
        path: 'activity-recorder',
        loadChildren: () =>
          import('./features/activity-recorder/activity-recorder.module')
            .then(m => m.ActivityRecorderModule)
      },
      {
        path: 'calendar',
        loadChildren: () =>
          import('./features/calendar/calendar.module')
            .then(m => m.CalendarModule)
      },
      {
        path: 'goals',
        loadChildren: () =>
          import('./features/goals/goals.module')
            .then(m => m.GoalsModule)
      },
      {
        path: 'surprise-goal',
        loadChildren: () =>
          import('./features/surprise-goal/surprise-goal.module')
            .then(m => m.SurpriseGoalModule)
      },
      {
        path: 'habits',
        loadChildren: () =>
          import('./features/habits/habits.module')
            .then(m => m.HabitsModule)
      },
      {
        path: 'challenges',
        loadChildren: () =>
          import('./features/challenges/challenges.module')
            .then(m => m.ChallengesModule)
      },
      {
        path: 'health',
        loadChildren: () =>
          import('./features/health/health.module')
            .then(m => m.HealthModule)
      },
      {
        path: 'career',
        loadChildren: () =>
          import('./features/career/career.module')
            .then(m => m.CareerModule)
      },
      {
        path: 'journal',
        loadChildren: () =>
          import('./features/journal/journal.module')
            .then(m => m.JournalModule)
      },
      {
        path: 'reports',
        loadChildren: () =>
          import('./features/reports/reports.module')
            .then(m => m.ReportsModule)
      },
      {
        path: 'settings',
        loadChildren: () =>
          import('./features/settings/settings.module')
            .then(m => m.SettingsModule)
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'welcome'
  }
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, {
      scrollPositionRestoration: 'enabled'
    })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule {}
