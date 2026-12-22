import { NgModule } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { SurpriseGoalRoutingModule } from './surprise-goal-routing.module';
import { SurpriseGoalComponent } from './surprise-goal.component';

@NgModule({
  declarations: [SurpriseGoalComponent],
  imports: [
    SharedModule,
    SurpriseGoalRoutingModule
  ]
})
export class SurpriseGoalModule {}
