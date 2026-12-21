import { NgModule } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { PlannerRoutingModule } from './planner-routing.module';
import { PlannerComponent } from './planner.component';

@NgModule({
  declarations: [PlannerComponent],
  imports: [
    SharedModule,
    PlannerRoutingModule
  ]
})
export class PlannerModule {}
