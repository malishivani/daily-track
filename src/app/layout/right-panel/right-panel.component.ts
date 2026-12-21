import { Component, OnInit, OnDestroy } from "@angular/core";

import { Router } from "@angular/router";

import { SurpriseGoalService } from "../../core/services/surprise-goal.service";
import { TaskModalService } from '../../core/services/task-modal.service';
import { DailySurprise } from "../../core/models/surprise-goal";

@Component({
  selector: "app-right-panel",
  templateUrl: "./right-panel.component.html",
  styleUrls: ["./right-panel.component.css"],
})
export class RightPanelComponent implements OnInit, OnDestroy {
  dailySurprise: DailySurprise | null = null;

goalError = '';

waterCount = 0;

waterTarget = 8;

quickNote = '';

noteSaved = false;

private activeDate = '';

private dateTimer?: ReturnType<typeof setInterval>;

private noteTimer?: ReturnType<typeof setTimeout>;
  today = new Date();

  currentDate = new Date();

  selectedDate = new Date();

  calendarDays: (Date | null)[] = [];

  weekDays: string[] = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

constructor(
  private router: Router,
  private surpriseGoalService: SurpriseGoalService,
  private taskModalService: TaskModalService
) {}

 ngOnInit(): void {

  this.generateCalendar();

  this.loadDailyData();

  this.loadQuickNote();

  this.dateTimer = setInterval(() => {

    const today = this.surpriseGoalService.getDateKey();

    if (today !== this.activeDate) {

      this.today = new Date();

      this.loadDailyData();
    }

  }, 30000);

}


  generateCalendar(): void {
    this.calendarDays = [];

    const year = this.currentDate.getFullYear();

    const month = this.currentDate.getMonth();

    const firstDay = new Date(year, month, 1).getDay();

    const totalDays = new Date(year, month + 1, 0).getDate();

    // Empty spaces before the first day

    for (let i = 0; i < firstDay; i++) {
      this.calendarDays.push(null);
    }

    // Generate dates

    for (let i = 1; i <= totalDays; i++) {
      this.calendarDays.push(new Date(year, month, i));
    }
  }

  previousMonth(): void {
    this.currentDate = new Date(
      this.currentDate.getFullYear(),
      this.currentDate.getMonth() - 1,
      1,
    );

    this.generateCalendar();
  }

  nextMonth(): void {
    this.currentDate = new Date(
      this.currentDate.getFullYear(),
      this.currentDate.getMonth() + 1,
      1,
    );

    this.generateCalendar();
  }

  selectDate(date: Date | null): void {
    if (!date) return;

    this.selectedDate = date;
  }

  isToday(date: Date | null): boolean {
    if (!date) return false;

    return date.toDateString() === this.today.toDateString();
  }

  isSelected(date: Date | null): boolean {
    if (!date) return false;

    return date.toDateString() === this.selectedDate.toDateString();
  }

  goToToday(): void {
    this.today = new Date();

    this.currentDate = new Date();

    this.selectedDate = new Date();

    this.generateCalendar();
  }

  openCalendar(): void {
    this.router.navigate(["/calendar"]);
  }

  openPlanner(): void {
    const year = this.selectedDate.getFullYear();

    const month = String(this.selectedDate.getMonth() + 1).padStart(2, "0");

    const day = String(this.selectedDate.getDate()).padStart(2, "0");

    this.router.navigate(["/planner"], {
      queryParams: {
        date: `${year}-${month}-${day}`,
      },
    });
  }

  // Load Daily Data

loadDailyData(): void {

  this.activeDate = this.surpriseGoalService.getDateKey();



  this.loadWaterCount();
}

// Surprise Goal

loadSurpriseGoal(): void {

  this.dailySurprise = null;

  this.goalError = '';

  this.surpriseGoalService.getDailyGoal().subscribe({

    next: (data) => {
      this.dailySurprise = data;
    },

    error: () => {
      this.goalError = 'Unable to load surprise goal.';
    }

  });

}

revealGoal(): void {

  if (!this.dailySurprise) return;

  this.dailySurprise.revealed = true;

  this.surpriseGoalService.saveGoal(
    this.dailySurprise
  );

}

completeGoal(): void {

  if (!this.dailySurprise) return;

  this.dailySurprise.completed = true;

  this.surpriseGoalService.saveGoal(
    this.dailySurprise
  );

}

// Water Tracker

get waterPercentage(): number {

  return Math.min(
    (this.waterCount / this.waterTarget) * 100,
    100
  );

}

loadWaterCount(): void {

  const savedWater = localStorage.getItem(
    `dt-water-${this.activeDate}`
  );

  this.waterCount = savedWater ? Number(savedWater) : 0;

}

addWater(): void {

  this.waterCount++;

  this.saveWaterCount();

}

removeWater(): void {

  if (this.waterCount > 0) {

    this.waterCount--;

    this.saveWaterCount();
  }

}

saveWaterCount(): void {

  localStorage.setItem(
    `dt-water-${this.activeDate}`,
    this.waterCount.toString()
  );

}

// Quick Notes

loadQuickNote(): void {

  this.quickNote = localStorage.getItem(
    'dt-quick-note'
  ) || '';

}

saveQuickNote(value: string): void {

  this.quickNote = value;

  localStorage.setItem(
    'dt-quick-note',
    this.quickNote
  );

  this.noteSaved = true;

  clearTimeout(this.noteTimer);

  this.noteTimer = setTimeout(() => {
    this.noteSaved = false;
  }, 2000);

}
addTaskForSelectedDate(): void {

  const selectedDate =
    this.surpriseGoalService.getDateKey(this.selectedDate);

  this.taskModalService.openAddTask(selectedDate);

}
// Cleanup

ngOnDestroy(): void {

  clearInterval(this.dateTimer);

  clearTimeout(this.noteTimer);

}
}
