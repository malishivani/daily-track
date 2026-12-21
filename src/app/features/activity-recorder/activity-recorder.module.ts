import { NgModule } from '@angular/core';

import { SharedModule } from '../../shared/shared.module';

import { ActivityRecorderRoutingModule } from
  './activity-recorder-routing.module';

import { ActivityRecorderComponent } from
  './activity-recorder.component';
import { ManualActivityComponent } from './manual-activity/manual-activity.component';

@NgModule({
  declarations: [
    ActivityRecorderComponent,
    ManualActivityComponent
  ],
  imports: [
    SharedModule,
    ActivityRecorderRoutingModule
  ]
})
export class ActivityRecorderModule {}
