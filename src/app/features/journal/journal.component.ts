import { Component, OnInit } from '@angular/core';
import { Journal } from '../../core/models/journal';
import { TaskService } from '../../core/services/task.service';

@Component({
  selector: 'app-journal',
  templateUrl: './journal.component.html',
  styleUrls: ['./journal.component.css']
})
export class JournalComponent implements OnInit {

  selectedDate = '';
  today = '';

  moods = ['😞', '😔', '😐', '😊', '😍'];

  journal!: Journal;

  saved = false;

  constructor(private taskService: TaskService) {}

  ngOnInit(): void {

    this.today = this.taskService.getDateKey();
    this.selectedDate = this.today;

    this.loadJournal();
  }

  loadJournal(): void {

    if (!this.selectedDate) {
      this.selectedDate = this.today;
    }

    const data = localStorage.getItem(
      `dt-journal-${this.selectedDate}`
    );

    this.journal = data ? JSON.parse(data) : {
      date: this.selectedDate,
      mood: '',
      diary: '',
      gratitude: '',
      achievements: '',
      improvements: '',
      tomorrow: ''
    };

    this.saved = false;
  }

  saveJournal(): void {

    if (!this.selectedDate || this.selectedDate > this.today) {
      return;
    }

    localStorage.setItem(
      `dt-journal-${this.selectedDate}`,
      JSON.stringify(this.journal)
    );

    this.saved = true;

    setTimeout(() => {
      this.saved = false;
    }, 2500);
  }

  deleteJournal(): void {

    if (confirm('Delete this journal entry?')) {

      localStorage.removeItem(
        `dt-journal-${this.selectedDate}`
      );

      this.loadJournal();
    }
  }

}
