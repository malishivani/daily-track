import { Component, OnInit } from '@angular/core';
import { SurpriseGoalService } from '../../core/services/surprise-goal.service';
import { DailySurprise } from '../../core/models/surprise-goal';

@Component({
  selector: 'app-surprise-goal',
  templateUrl: './surprise-goal.component.html',
  styleUrls: ['./surprise-goal.component.css']
})
export class SurpriseGoalComponent implements OnInit {

  todayGoal: DailySurprise | null = null;

  title = '';
  duration = 15;

  message = '';

  constructor(public goalService: SurpriseGoalService) {}

  ngOnInit(): void {
    this.loadGoal();
  }

  loadGoal(): void {

    this.goalService.getDailyGoal().subscribe({
      next: goal => this.todayGoal = goal,
      error: () => this.message = 'Unable to load goal.'
    });

  }

  revealGoal(): void {

    if (!this.todayGoal) return;

    this.todayGoal.revealed = true;

    this.goalService.saveGoal(this.todayGoal);

  }

  completeGoal(): void {

    if (!this.todayGoal) return;

    this.todayGoal.completed = true;

    this.goalService.saveGoal(this.todayGoal);

  }

  addGoal(): void {

    if (!this.title.trim() || this.duration < 1) {
      return;
    }

    this.goalService.addCustomGoal(
      this.title.trim(),
      this.duration
    );

    this.title = '';

    this.message = 'Custom goal added successfully!';

  }

  get history(): DailySurprise[] {

    return this.goalService.getHistory().filter(
      item => item.date !== this.goalService.getDateKey()
    );

  }

  get completedCount(): number {

    return this.goalService.getHistory().filter(
      item => item.completed
    ).length;

  }

}
