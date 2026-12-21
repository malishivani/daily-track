import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SurpriseGoalRoutingModule } from './surprise-goal-routing.module';
import { SurpriseGoalComponent } from './surprise-goal.component';


@NgModule({
  declarations: [
    SurpriseGoalComponent
  ],
  imports: [
    CommonModule,
    SurpriseGoalRoutingModule
  ]
})
export class SurpriseGoalModule { }
