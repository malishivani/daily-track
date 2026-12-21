import { NgModule } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { HealthRoutingModule } from './health-routing.module';
import { HealthComponent } from './health.component';

@NgModule({
  declarations: [HealthComponent],
  imports: [
    SharedModule,
    HealthRoutingModule
  ]
})
export class HealthModule {}
