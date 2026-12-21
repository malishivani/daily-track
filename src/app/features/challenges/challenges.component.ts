import { Component } from '@angular/core';
import { TaskService } from '../../core/services/task.service';

interface Challenge {
  id: string;
  title: string;
  duration: number;
  startDate: string;
  completedDates: string[];
}

@Component({
  selector: 'app-challenges',
  templateUrl: './challenges.component.html',
  styleUrls: ['./challenges.component.css']
})
export class ChallengesComponent {

  title = '';
  duration = 7;

  durations = [7, 21, 30, 90];

  challenges: Challenge[] = JSON.parse(
    localStorage.getItem('dt-challenges') || '[]'
  );

  constructor(private taskService: TaskService) {}

  addChallenge(): void {

    if (!this.title.trim()) return;

    this.challenges.push({
      id: crypto.randomUUID(),
      title: this.title.trim(),
      duration: this.duration,
      startDate: this.taskService.getDateKey(),
      completedDates: []
    });

    this.title = '';

    this.saveChallenges();
  }

  markToday(challenge: Challenge): void {

    const today = this.taskService.getDateKey();

    if (
      challenge.completedDates.includes(today) ||
      this.remainingDays(challenge) === 0
    ) {
      return;
    }

    challenge.completedDates.push(today);

    this.saveChallenges();
  }

  isDoneToday(challenge: Challenge): boolean {

    return challenge.completedDates.includes(
      this.taskService.getDateKey()
    );

  }

  getProgress(challenge: Challenge): number {

    return Math.round(
      challenge.completedDates.length /
      challenge.duration * 100
    );

  }

  remainingDays(challenge: Challenge): number {

    const start = Date.parse(challenge.startDate);

    const today = Date.parse(
      this.taskService.getDateKey()
    );

    const elapsed = Math.floor(
      (today - start) / 86400000
    );

    return Math.max(0, challenge.duration - elapsed);
  }

  deleteChallenge(id: string): void {

    if (confirm('Delete this challenge?')) {

      this.challenges = this.challenges.filter(
        challenge => challenge.id !== id
      );

      this.saveChallenges();
    }
  }

  saveChallenges(): void {

    localStorage.setItem(
      'dt-challenges',
      JSON.stringify(this.challenges)
    );

  }
}
