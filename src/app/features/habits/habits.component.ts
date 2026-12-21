import { Component, OnInit } from '@angular/core';
import { Habit } from '../../core/models/habit';
import { TaskService } from '../../core/services/task.service';

@Component({
  selector: 'app-habits',
  templateUrl: './habits.component.html',
  styleUrls: ['./habits.component.css']
})
export class HabitsComponent implements OnInit {

  habitName = '';

  habits: Habit[] = [];

  weekDates: Date[] = [];

  today = new Date();

  constructor(public taskService: TaskService) {}

  ngOnInit(): void {

    this.habits = JSON.parse(
      localStorage.getItem('dt-habits') || '[]'
    );

    this.generateWeek();
  }

  generateWeek(): void {

    const start = new Date();

    const day = (start.getDay() + 6) % 7;

    start.setDate(start.getDate() - day);

    this.weekDates = [];

    for (let i = 0; i < 7; i++) {

      const date = new Date(start);

      date.setDate(start.getDate() + i);

      this.weekDates.push(date);
    }
  }

  addHabit(): void {

    if (!this.habitName.trim()) return;

    this.habits.push({
      id: crypto.randomUUID(),
      name: this.habitName.trim(),
      completedDates: []
    });

    this.habitName = '';

    this.saveHabits();
  }

  toggleHabit(habit: Habit, date: Date): void {

    if (this.isFuture(date)) return;

    const key = this.taskService.getDateKey(date);

    if (habit.completedDates.includes(key)) {

      habit.completedDates =
        habit.completedDates.filter(d => d !== key);

    } else {

      habit.completedDates.push(key);

    }

    this.saveHabits();
  }

  isCompleted(habit: Habit, date: Date): boolean {

    return habit.completedDates.includes(
      this.taskService.getDateKey(date)
    );

  }

  isFuture(date: Date): boolean {

    return this.taskService.getDateKey(date) >
      this.taskService.getDateKey();

  }

  getStreak(habit: Habit): number {

    let streak = 0;

    const date = new Date();

    if (!this.isCompleted(habit, date)) {
      date.setDate(date.getDate() - 1);
    }

    while (this.isCompleted(habit, date)) {

      streak++;

      date.setDate(date.getDate() - 1);

    }

    return streak;
  }

  deleteHabit(id: string): void {

    if (confirm('Delete this habit?')) {

      this.habits = this.habits.filter(
        habit => habit.id !== id
      );

      this.saveHabits();

    }
  }

  saveHabits(): void {

    localStorage.setItem(
      'dt-habits',
      JSON.stringify(this.habits)
    );

  }

}
