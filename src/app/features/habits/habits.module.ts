import { NgModule } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { HabitsRoutingModule } from './habits-routing.module';
import { HabitsComponent } from './habits.component';

@NgModule({
  declarations: [HabitsComponent],
  imports: [
    SharedModule,
    HabitsRoutingModule
  ]
})
export class HabitsModule {}
