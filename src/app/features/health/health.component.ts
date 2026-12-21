import { Component, OnInit } from '@angular/core';
import { Health } from '../../core/models/health';
import { TaskService } from '../../core/services/task.service';

@Component({
  selector: 'app-health',
  templateUrl: './health.component.html',
  styleUrls: ['./health.component.css']
})
export class HealthComponent implements OnInit {

  selectedDate = '';
  today = '';

  moods = ['😞', '😕', '😐', '😊', '😄'];

  saved = false;

  health: Health = {
    date: '',
    water: 0,
    sleep: 0,
    exercise: 0,
    mood: '',
    energy: 5
  };

  constructor(private taskService: TaskService) {}

  ngOnInit(): void {

    this.today = this.taskService.getDateKey();

    this.selectedDate = this.today;

    this.loadHealth();
  }

  loadHealth(): void {

    if (!this.selectedDate) return;

    this.saved = false;

    const data = localStorage.getItem(
      `dt-health-${this.selectedDate}`
    );

    this.health = data ? JSON.parse(data) : {
      date: this.selectedDate,
      water: 0,
      sleep: 0,
      exercise: 0,
      mood: '',
      energy: 5
    };

    this.health.water = Number(
      localStorage.getItem(
        `dt-water-${this.selectedDate}`
      ) || 0
    );
  }

  updateWater(value: number): void {

    this.health.water = Math.max(
      0,
      this.health.water + value
    );

    localStorage.setItem(
      `dt-water-${this.selectedDate}`,
      String(this.health.water)
    );

    this.saved = false;
  }

  saveHealth(): void {

    if (
      !this.selectedDate ||
      this.selectedDate > this.today ||
      this.health.sleep == null ||
      this.health.sleep < 0 ||
      this.health.sleep > 24 ||
      this.health.exercise == null ||
      this.health.exercise < 0 ||
      this.health.exercise > 1440
    ) {
      alert('Please enter valid health details.');
      return;
    }

    this.health.date = this.selectedDate;

    localStorage.setItem(
      `dt-health-${this.selectedDate}`,
      JSON.stringify(this.health)
    );

    this.saved = true;

    setTimeout(() => {
      this.saved = false;
    }, 2500);
  }
}
