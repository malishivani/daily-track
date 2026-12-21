import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { TaskCardComponent } from './components/task-card/task-card.component';
import { ProgressCardComponent } from './components/progress-card/progress-card.component';
import { ConfirmModalComponent } from './components/confirm-modal/confirm-modal.component';
import { LoaderComponent } from './components/loader/loader.component';
import { EmptyStateComponent } from './components/empty-state/empty-state.component';
import { TaskModalComponent } from './components/task-modal/task-modal.component';
import { LiveTimerComponent } from './components/live-timer/live-timer.component';

@NgModule({
  declarations: [
    TaskCardComponent,
    ProgressCardComponent,
    ConfirmModalComponent,
    LoaderComponent,
    EmptyStateComponent,
    TaskModalComponent,
    LiveTimerComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule
  ],
  exports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    TaskCardComponent,
    ProgressCardComponent,
    ConfirmModalComponent,
    LoaderComponent,
    EmptyStateComponent,
    TaskModalComponent,
    LiveTimerComponent
  ]
})
export class SharedModule {}
