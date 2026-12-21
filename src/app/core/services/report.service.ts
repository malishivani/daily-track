import { Injectable } from '@angular/core';
import { TaskService } from './task.service';

@Injectable({
  providedIn: 'root'
})
export class ReportService {

  constructor(private taskService: TaskService) {}

  getDateRange(period: string, selectedDate: string) {

    const date = new Date(`${selectedDate}T00:00:00`);

    const start = new Date(date);
    const end = new Date(date);

    switch (period) {

      case 'Weekly':

        start.setDate(
          date.getDate() - (date.getDay() + 6) % 7
        );

        end.setTime(start.getTime());
        end.setDate(start.getDate() + 6);

        break;

      case 'Monthly':

        start.setDate(1);

        end.setMonth(end.getMonth() + 1, 0);

        break;

      case 'Yearly':

        start.setMonth(0, 1);
        end.setMonth(11, 31);

        break;
    }

    return {
      start: this.taskService.getDateKey(start),
      end: this.taskService.getDateKey(end)
    };
  }

}
