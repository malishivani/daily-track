import { Component } from '@angular/core';
import { GoalService } from '../../core/services/goal.service';
import { Goal } from '../../core/models/goal';

@Component({
  selector: 'app-goals',
  templateUrl: './goals.component.html',
  styleUrls: ['./goals.component.css']
})
export class GoalsComponent {

  showForm = false;

  selectedFilter = 'All';

  goalTypes: Goal['type'][] = [
    'Daily', 'Weekly', 'Monthly', 'Yearly'
  ];

  filters = ['All', ...this.goalTypes];

  title = '';
  type: Goal['type'] = 'Daily';
  target = 1;
  deadline = '';

  constructor(public goalService: GoalService) {}

  addGoal(): void {

    if (
      !this.title.trim() ||
      !this.deadline ||
      !Number.isInteger(this.target) ||
      this.target < 1
    ) {
      return;
    }

    this.goalService.addGoal({
      id: crypto.randomUUID(),
      title: this.title.trim(),
      type: this.type,
      target: this.target,
      achieved: 0,
      deadline: this.deadline
    });

    this.selectedFilter = 'All';
    this.title = '';
    this.target = 1;
    this.deadline = '';
    this.showForm = false;
  }

  filterGoals(goals: Goal[]): Goal[] {

    return this.selectedFilter === 'All'
      ? goals
      : goals.filter(goal =>
          goal.type === this.selectedFilter
        );
  }

  deleteGoal(id: string): void {

    if (confirm('Delete this goal?')) {
      this.goalService.deleteGoal(id);
    }

  }

}
