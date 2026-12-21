import { NgModule } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { GoalsRoutingModule } from './goals-routing.module';
import { GoalsComponent } from './goals.component';

@NgModule({
  declarations: [GoalsComponent],
  imports: [
    SharedModule,
    GoalsRoutingModule
  ]
})
export class GoalsModule {}
