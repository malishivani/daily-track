import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Task } from '../models/task';

export interface TaskModalState {
  isOpen: boolean;
  task: Task | null;
  selectedDate?: string;
}

@Injectable({
  providedIn: 'root'
})
export class TaskModalService {

  private modalSubject =
    new BehaviorSubject<TaskModalState>({
      isOpen: false,
      task: null
    });

  readonly modalState$ =
    this.modalSubject.asObservable();

  // Open Add Task Popup

  openAddTask(selectedDate?: string): void {

    this.modalSubject.next({
      isOpen: true,
      task: null,
      selectedDate
    });

  }

  // Open Edit Task Popup

  openEditTask(task: Task): void {

    this.modalSubject.next({
      isOpen: true,
      task
    });

  }

  // Close Popup

  closeModal(): void {

    this.modalSubject.next({
      isOpen: false,
      task: null
    });

  }

}
