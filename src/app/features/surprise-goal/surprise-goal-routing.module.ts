import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { SurpriseGoalComponent } from './surprise-goal.component';

const routes: Routes = [
  {
    path: '',
    component: SurpriseGoalComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SurpriseGoalRoutingModule { }
