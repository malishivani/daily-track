import { NgModule } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { ChallengesRoutingModule } from './challenges-routing.module';
import { ChallengesComponent } from './challenges.component';

@NgModule({
  declarations: [ChallengesComponent],
  imports: [
    SharedModule,
    ChallengesRoutingModule
  ]
})
export class ChallengesModule {}
