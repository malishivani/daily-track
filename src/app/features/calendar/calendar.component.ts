import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { Task } from '../../core/models/task';
import { TaskService } from '../../core/services/task.service';
import { TaskModalService } from '../../core/services/task-modal.service';

@Component({
  selector: 'app-calendar',
  templateUrl: './calendar.component.html',
  styleUrls: ['./calendar.component.css']
})
export class CalendarComponent implements OnInit, OnDestroy {

  currentDate = new Date();
  selectedDate = new Date();

  weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  calendarDays: (Date | null)[] = [];

  allTasks: Task[] = [];
  selectedTasks: Task[] = [];

  private subscription?: Subscription;

  constructor(
    public taskService: TaskService,
    private modalService: TaskModalService
  ) {}

  ngOnInit(): void {

    this.generateCalendar();

    this.subscription = this.taskService.tasks$
      .subscribe(tasks => {
        this.allTasks = tasks;
        this.selectDate(this.selectedDate);
      });
  }

  generateCalendar(): void {

    const year = this.currentDate.getFullYear();
    const month = this.currentDate.getMonth();

    const firstDay = new Date(year, month, 1).getDay();

    const totalDays =
      new Date(year, month + 1, 0).getDate();

    this.calendarDays = Array(firstDay).fill(null);

    for (let i = 1; i <= totalDays; i++) {
      this.calendarDays.push(new Date(year, month, i));
    }
  }

  changeMonth(value: number): void {

    this.currentDate = new Date(
      this.currentDate.getFullYear(),
      this.currentDate.getMonth() + value,
      1
    );

    this.generateCalendar();
    this.selectDate(this.currentDate);
  }

  goToToday(): void {

    this.currentDate = new Date();
    this.generateCalendar();
    this.selectDate(this.currentDate);

  }

  selectDate(date: Date): void {

    this.selectedDate = date;

    this.selectedTasks = this.allTasks
      .filter(task =>
        task.date === this.taskService.getDateKey(date)
      )
      .sort((a, b) =>
        a.startTime.localeCompare(b.startTime)
      );
  }

  getTaskCount(date: Date): number {

    return this.allTasks.filter(task =>
      task.date === this.taskService.getDateKey(date)
    ).length;

  }

  isToday(date: Date): boolean {

    return date.toDateString() ===
      new Date().toDateString();

  }

  isSelected(date: Date): boolean {

    return date.toDateString() ===
      this.selectedDate.toDateString();

  }

  addTask(): void {

    this.modalService.openAddTask(
      this.taskService.getDateKey(this.selectedDate)
    );

  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }
}
