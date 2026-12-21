import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Goal } from '../models/goal';

@Injectable({
  providedIn: 'root'
})
export class GoalService {

  private storageKey = 'dt-goals';

  private goalsSubject = new BehaviorSubject<Goal[]>(
    JSON.parse(localStorage.getItem(this.storageKey) || '[]')
  );

  goals$ = this.goalsSubject.asObservable();

  private saveGoals(goals: Goal[]): void {
    localStorage.setItem(
      this.storageKey,
      JSON.stringify(goals)
    );

    this.goalsSubject.next(goals);
  }

  addGoal(goal: Goal): void {

    this.saveGoals([
      ...this.goalsSubject.value,
      goal
    ]);

  }

  updateProgress(id: string, value: number): void {

    const goals = this.goalsSubject.value.map(goal => {

      if (goal.id === id) {

        return {
          ...goal,
          achieved: Math.min(
            goal.target,
            Math.max(0, goal.achieved + value)
          )
        };

      }

      return goal;

    });

    this.saveGoals(goals);
  }

  deleteGoal(id: string): void {

    this.saveGoals(
      this.goalsSubject.value.filter(
        goal => goal.id !== id
      )
    );

  }

  getProgress(goal: Goal): number {

    return goal.target > 0
      ? Math.round((goal.achieved / goal.target) * 100)
      : 0;

  }

}
