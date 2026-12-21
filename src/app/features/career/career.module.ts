import { NgModule } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { CareerRoutingModule } from './career-routing.module';
import { CareerComponent } from './career.component';

@NgModule({
  declarations: [CareerComponent],
  imports: [
    SharedModule,
    CareerRoutingModule
  ]
})
export class CareerModule {}
