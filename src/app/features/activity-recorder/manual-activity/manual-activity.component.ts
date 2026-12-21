import {
  Component,
  ElementRef,
  ViewChild,
  EventEmitter,
  Output,
  inject
} from '@angular/core';

import {
  FormBuilder,
  Validators
} from '@angular/forms';

import { TimerService } from
  '../../../core/services/timer.service';

import { TaskService } from
  '../../../core/services/task.service';

import { Task } from
  '../../../core/models/task';

import { Activity , ActivityType } from
  '../../../core/models/activity';

import {
  ACTIVITY_TYPES,
  ACTIVITY_CATEGORIES
} from '../../../core/constants/activity.constants';

import { timeRangeValidator } from
  '../../../core/validators/time.validator';

@Component({
  selector: 'app-manual-activity',
  templateUrl: './manual-activity.component.html',
  styleUrls: ['./manual-activity.component.css']
})
export class ManualActivityComponent {

  isEditMode = false;

editingActivity: Activity | null = null;

isOvernight = false;

@Output() activityUpdated = new EventEmitter<string>();

  private fb = inject(FormBuilder);

  private timerService = inject(TimerService);

  private taskService = inject(TaskService);
  @Output() activitySaved = new EventEmitter<string>();

  @ViewChild('activityDialog')
  activityDialog!: ElementRef<HTMLDialogElement>;

  activityTypes = ACTIVITY_TYPES;

  categories = ACTIVITY_CATEGORIES;

  availableTasks: Task[] = [];

  maxDate = this.taskService.getDateKey();

  errorMessage = '';

  activityForm = this.fb.nonNullable.group({

    taskId: [''],

    taskTitle: [
      '',
      [
        Validators.required,
        Validators.pattern(/\S/),
        Validators.maxLength(100)
      ]
    ],

    category: [
      'Other',
      Validators.required
    ],

    activityType: [
      'Productive' as ActivityType,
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

    notes: [
      '',
      Validators.maxLength(500)
    ]

  }, {
    validators: timeRangeValidator
  });

  // Open popup

 openModal(selectedDate?: string): void {

  this.isEditMode = false;

  this.editingActivity = null;

  this.isOvernight = false;

  this.activityForm.enable();

  this.maxDate = this.taskService.getDateKey();

  const date =
    selectedDate && selectedDate <= this.maxDate
      ? selectedDate
      : this.maxDate;

  this.errorMessage = '';

  this.activityForm.reset({

    taskId: '',

    taskTitle: '',

    category: 'Other',

    activityType: 'Productive',

    date,

    startTime: '',

    endTime: '',

    notes: ''

  });

  this.loadTasks(date);

  this.activityDialog.nativeElement.showModal();

}
getTimeValue(dateTime: string): string {

  const date = new Date(dateTime);

  const hours = String(
    date.getHours()
  ).padStart(2, '0');

  const minutes = String(
    date.getMinutes()
  ).padStart(2, '0');

  const seconds = String(
    date.getSeconds()
  ).padStart(2, '0');

  return `${hours}:${minutes}:${seconds}`;

}
openEditModal(activity: Activity): void {

  this.isEditMode = true;

  this.editingActivity = activity;

  this.errorMessage = '';

  this.maxDate = this.taskService.getDateKey();

  this.activityForm.enable();

  this.loadTasks(activity.date);

  this.isOvernight =
    this.taskService.getDateKey(
      new Date(activity.startTime)
    ) !==
    this.taskService.getDateKey(
      new Date(activity.endTime)
    );

  this.activityForm.reset({

    taskId: activity.taskId || '',

    taskTitle: activity.taskTitle,

    category: activity.category,

    activityType: activity.activityType ||
      'Productive',

    date: activity.date,

    startTime: this.getTimeValue(
      activity.startTime
    ),

    endTime: this.getTimeValue(
      activity.endTime
    ),

    notes: activity.notes || ''

  });

  // Require explicit classification for older records

  if (!activity.activityType) {

    this.activityForm.controls.activityType
      .setErrors({ classificationRequired: true });

  }

  // Preserve the existing task relationship

  this.activityForm.controls.taskId.disable();

  if (activity.taskId) {

    this.activityForm.controls.date.disable();

  }

  this.activityDialog.nativeElement.showModal();

}
  // Close popup

  closeModal(): void {

    this.activityDialog.nativeElement.close();

  }

  // Load tasks for selected date

  loadTasks(date: string): void {

    this.availableTasks =
      this.taskService.getAllTasks().filter(
        task => task.date === date
      );

  }

  // Change date

  onDateChange(): void {

    const date =
      this.activityForm.controls.date.value;

    this.loadTasks(date);

    this.activityForm.patchValue({

      taskId: '',

      taskTitle: '',

      category: 'Other'

    });

  }

  // Select existing task

  onTaskChange(): void {

    const taskId =
      this.activityForm.controls.taskId.value;

    const task = this.availableTasks.find(
      item => item.id === taskId
    );

    if (task) {

      this.activityForm.patchValue({

        taskTitle: task.title,

        category: task.category

      });

    } else {

      this.activityForm.patchValue({

        taskTitle: '',

        category: 'Other'

      });

    }

  }

  // Check linked task

  get isLinkedTask(): boolean {

    return !!this.activityForm.controls.taskId.value;

  }

  // Calculate duration automatically

  get durationSeconds(): number {

    const {
      date,
      startTime,
      endTime
    } = this.activityForm.getRawValue();

    if (!date || !startTime || !endTime) {
      return 0;
    }

    const start = new Date(
      `${date}T${startTime}`
    );

    const end = new Date(
      `${date}T${endTime}`
    );

    return Math.max(
      0,
      Math.floor(
        (end.getTime() - start.getTime()) / 1000
      )
    );

  }

  // Display formatted duration

  get formattedDuration(): string {

    return this.timerService.formatTime(
      this.durationSeconds
    );

  }

  // Validate form fields

  isInvalid(controlName: string): boolean {

    const control =
      this.activityForm.get(controlName);

    return !!(
      control &&
      control.invalid &&
      control.touched
    );

  }

  // Save manual activity
saveActivity(): void {

  this.errorMessage = '';

  if (this.isOvernight) {

    this.errorMessage =
      'Editing overnight recordings requires separate start and end dates.';

    return;
  }

  if (this.activityForm.invalid) {

    this.activityForm.markAllAsTouched();

    if (
      this.activityForm.controls.activityType.invalid
    ) {

      this.errorMessage =
        'Please select an activity classification.';

    }

    return;

  }

  try {

    const formData =
      this.activityForm.getRawValue();

    if (this.isEditMode && this.editingActivity) {

      this.timerService.updateActivity(

        this.editingActivity.id,

        {

          taskTitle: formData.taskTitle,

          category: formData.category,

          date: formData.date,

          startTime: formData.startTime,

          endTime: formData.endTime,

          activityType: formData.activityType,

          notes: formData.notes

        }

      );

      this.activityUpdated.emit(formData.date);

    } else {

      this.timerService.addManualActivity(formData);

      this.activitySaved.emit(formData.date);

    }

    this.closeModal();

  } catch (error) {

    this.errorMessage =
      error instanceof Error
        ? error.message
        : 'Unable to save activity.';

  }

}
  get availableCategories(): string[] {

  const category =
    this.activityForm.controls.category.value;

  return this.categories.includes(category)
    ? this.categories
    : [category, ...this.categories];

}

}
