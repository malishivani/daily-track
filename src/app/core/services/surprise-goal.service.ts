import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, map } from 'rxjs';

import {
  SurpriseGoal,
  DailySurprise
} from '../models/surprise-goal';

@Injectable({
  providedIn: 'root'
})
export class SurpriseGoalService {

  constructor(private http: HttpClient) {}

  getDateKey(date = new Date()): string {

    const year = date.getFullYear();

    const month = String(
      date.getMonth() + 1
    ).padStart(2, '0');

    const day = String(
      date.getDate()
    ).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  getDailyGoal(): Observable<DailySurprise> {

    const today = this.getDateKey();

    const savedGoal = localStorage.getItem(
      `dt-surprise-${today}`
    );

    if (savedGoal) {
      return of(JSON.parse(savedGoal));
    }

    return this.http.get<SurpriseGoal[]>(
      'assets/data/surprise-goals.json'
    ).pipe(

      map(goals => {

        if (!goals.length) {
          throw new Error('No surprise goals available');
        }

        const yesterday = new Date();

        yesterday.setDate(yesterday.getDate() - 1);

        const previous = localStorage.getItem(
          `dt-surprise-${this.getDateKey(yesterday)}`
        );

        let availableGoals = goals;

        if (previous && goals.length > 1) {

          const previousGoal: DailySurprise =
            JSON.parse(previous);

          availableGoals = goals.filter(
            goal => goal.id !== previousGoal.goal.id
          );
        }

        const randomIndex = Math.floor(
          Math.random() * availableGoals.length
        );

        const dailyGoal: DailySurprise = {
          date: today,
          goal: availableGoals[randomIndex],
          revealed: false,
          completed: false
        };

        this.saveGoal(dailyGoal);

        return dailyGoal;
      })

    );
  }

  saveGoal(goal: DailySurprise): void {

    localStorage.setItem(
      `dt-surprise-${goal.date}`,
      JSON.stringify(goal)
    );

  }

}
