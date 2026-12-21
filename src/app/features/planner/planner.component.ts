import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { Task } from '../../core/models/task';
import { TaskService } from '../../core/services/task.service';
import { TaskModalService } from '../../core/services/task-modal.service';

@Component({
  selector: 'app-planner',
  templateUrl: './planner.component.html',
  styleUrls: ['./planner.component.css']
})
export class PlannerComponent implements OnInit, OnDestroy {

  selectedDate = '';
  tasks: Task[] = [];
  progress = 0;

  private subscription?: Subscription;

  constructor(
    private taskService: TaskService,
    private modalService: TaskModalService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.selectedDate =
      this.route.snapshot.queryParamMap.get('date') ||
      this.taskService.getDateKey();

    this.loadTasks();
  }

  loadTasks(): void {

    this.subscription?.unsubscribe();

    this.subscription = this.taskService
      .getTasksByDate(this.selectedDate)
      .subscribe(tasks => {

        this.tasks = tasks;

        this.progress =
          this.taskService.getCompletionPercentage(tasks);

      });
  }

  changeDay(days: number): void {

    const date = new Date();

    date.setDate(date.getDate() + days);

    this.selectedDate = this.taskService.getDateKey(date);

    this.loadTasks();
  }

  addTask(): void {
    this.modalService.openAddTask(this.selectedDate);
  }
  carryForward(): void {

  if (confirm('Move unfinished earlier tasks to today?')) {

    this.taskService.carryForwardTasks();

    this.changeDay(0);

  }
}

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }
}
