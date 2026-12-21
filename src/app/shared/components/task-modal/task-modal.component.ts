import {
  Component,
  OnInit,
  OnDestroy,
  HostListener,
  ViewChild,
  ElementRef
} from '@angular/core';

import {
  FormBuilder,
  FormGroup,
  FormArray,
  Validators
} from '@angular/forms';

import { Subscription } from 'rxjs';

import { TaskService } from '../../../core/services/task.service';

import { TaskModalService } from
  '../../../core/services/task-modal.service';

import { Task } from '../../../core/models/task';

import {
  TASK_CATEGORIES,
  TASK_PRIORITIES,
  REPEAT_OPTIONS
} from '../../../core/constants/task.constants';

import { timeRangeValidator } from
  '../../../core/validators/time.validator';

@Component({
  selector: 'app-task-modal',
  templateUrl: './task-modal.component.html',
  styleUrls: ['./task-modal.component.css']
})
export class TaskModalComponent implements OnInit, OnDestroy {

  @ViewChild('taskDialog')
set taskDialog(element: ElementRef<HTMLDialogElement> | undefined) {

  if (element && !element.nativeElement.open) {
    element.nativeElement.showModal();
  }

}

onBackdropClick(event: MouseEvent): void {

  if (event.target === event.currentTarget) {
    this.closeModal();
  }

}
  taskForm!: FormGroup;

  isOpen = false;

  isEditMode = false;

  selectedTask: Task | null = null;

  categories = TASK_CATEGORIES;

  priorities = TASK_PRIORITIES;

  repeatOptions = REPEAT_OPTIONS;

  saveError = '';

  private modalSubscription?: Subscription;

  constructor(
    private fb: FormBuilder,
    private taskService: TaskService,
    private taskModalService: TaskModalService
  ) {}

  ngOnInit(): void {

    this.initializeForm();

    this.listenToModal();

  }

  // Initialize Reactive Form

  initializeForm(): void {

    this.taskForm = this.fb.group({

      title: [
        '',
        [
          Validators.required,
          Validators.pattern(/\S/),
          Validators.maxLength(100)
        ]
      ],

      description: [
        '',
        Validators.maxLength(500)
      ],

      category: [
        'Personal',
        Validators.required
      ],

      priority: [
        'Medium',
        Validators.required
      ],

      date: [
        this.taskService.getDateKey(),
        Validators.required
      ],

      startTime: [
        '',
        Validators.required
      ],

      endTime: [
        '',
        Validators.required
      ],

      repeat: [
        'None',
        Validators.required
      ],

      subtasks: this.fb.array([]),

      notes: [
        '',
        Validators.maxLength(1000)
      ]

    }, {
      validators: timeRangeValidator
    });

  }

  // Listen for popup events

  listenToModal(): void {

    this.modalSubscription =
      this.taskModalService.modalState$.subscribe(state => {

        this.isOpen = state.isOpen;

        this.selectedTask = state.task;

        this.isEditMode = !!state.task;

        this.saveError = '';

        if (state.isOpen) {

          this.resetForm();

          if (state.task) {

            this.populateForm(state.task);

          } else if (state.selectedDate) {

            this.taskForm.patchValue({
              date: state.selectedDate
            });

          }

        }

      });

  }

  // Reset Form

  resetForm(): void {

    this.subtasks.clear();

    this.taskForm.reset({

      title: '',
      description: '',
      category: 'Personal',
      priority: 'Medium',
      date: this.taskService.getDateKey(),
      startTime: '',
      endTime: '',
      repeat: 'None',
      notes: ''

    });

  }

  // Populate existing task for editing

  populateForm(task: Task): void {

    this.taskForm.patchValue({

      title: task.title,
      description: task.description,
      category: task.category,
      priority: task.priority,
      date: task.date,
      startTime: task.startTime,
      endTime: task.endTime,
      repeat: task.repeat,
      notes: task.notes

    });

    task.subtasks.forEach(subtask => {

      this.subtasks.push(

        this.fb.group({

          id: [subtask.id],

          title: [
            subtask.title,
            [
              Validators.required,
              Validators.pattern(/\S/),
              Validators.maxLength(100)
            ]
          ],

          completed: [subtask.completed]

        })

      );

    });

  }

  // Subtask FormArray

  get subtasks(): FormArray {

    return this.taskForm.get('subtasks') as FormArray;

  }

  // Add Subtask

  addSubtask(): void {

    this.subtasks.push(

      this.fb.group({

        id: [crypto.randomUUID()],

        title: [
          '',
          [
            Validators.required,
            Validators.pattern(/\S/),
            Validators.maxLength(100)
          ]
        ],

        completed: [false]

      })

    );

  }

  // Remove Subtask

  removeSubtask(index: number): void {

    this.subtasks.removeAt(index);

  }

  // Calculate Estimated Duration

  get estimatedMinutes(): number {

    const startTime =
      this.taskForm.get('startTime')?.value;

    const endTime =
      this.taskForm.get('endTime')?.value;

    if (!startTime || !endTime) {
      return 0;
    }

    const [startHour, startMinute] =
      startTime.split(':').map(Number);

    const [endHour, endMinute] =
      endTime.split(':').map(Number);

    const startTotal =
      startHour * 60 + startMinute;

    const endTotal =
      endHour * 60 + endMinute;

    return Math.max(0, endTotal - startTotal);

  }

  // Display duration

  get formattedDuration(): string {

    return this.taskService.formatMinutes(
      this.estimatedMinutes
    );

  }

  // Check validation

  isInvalid(controlName: string): boolean {

    const control = this.taskForm.get(controlName);

    return !!(
      control &&
      control.invalid &&
      control.touched
    );

  }

  // Save Task

  saveTask(): void {

    this.saveError = '';

    if (this.taskForm.invalid) {

      this.taskForm.markAllAsTouched();

      return;
    }

    const formValue = this.taskForm.getRawValue();

    const taskData = {

      title: formValue.title.trim(),

      description: formValue.description.trim(),

      category: formValue.category,

      priority: formValue.priority,

      date: formValue.date,

      startTime: formValue.startTime,

      endTime: formValue.endTime,

      estimatedMinutes: this.estimatedMinutes,

      repeat: formValue.repeat,

      subtasks: formValue.subtasks,

      notes: formValue.notes.trim()

    };

    try {

      if (this.isEditMode && this.selectedTask) {

        this.taskService.updateTask({

          ...this.selectedTask,

          ...taskData

        });

      } else {

        this.taskService.addTask({

          ...taskData,

          status: 'Pending',

          actualMinutes: 0

        });

      }

      this.closeModal();

    } catch {

      this.saveError =
        'Unable to save the task. Please try again.';

    }

  }

  // Close Popup

  closeModal(): void {

    this.taskModalService.closeModal();

  }

  // Close using Escape key

  @HostListener('document:keydown.escape')
  onEscape(): void {

    if (this.isOpen) {
      this.closeModal();
    }

  }

  // Cleanup

  ngOnDestroy(): void {

    this.modalSubscription?.unsubscribe();

  }

}
