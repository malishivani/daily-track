import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { ActivityRecorderComponent } from
  './activity-recorder.component';

const routes: Routes = [
  {
    path: '',
    component: ActivityRecorderComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ActivityRecorderRoutingModule {}
