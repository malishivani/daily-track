import {
  Component,
  AfterViewInit,
  OnDestroy,
  ViewChild,
  ElementRef
} from '@angular/core';

import { Chart, registerables } from 'chart.js';
import { combineLatest, Subscription } from 'rxjs';

import { TaskService } from '../../core/services/task.service';
import { TimerService } from '../../core/services/timer.service';
import { ReportService } from '../../core/services/report.service';
import { ProductivityService } from '../../core/services/productivity.service';

Chart.register(...registerables);

@Component({
  selector: 'app-reports',
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.css']
})
export class ReportsComponent implements AfterViewInit, OnDestroy {

  @ViewChild('productivityChart')
  productivityChart!: ElementRef<HTMLCanvasElement>;

  @ViewChild('comparisonChart')
  comparisonChart!: ElementRef<HTMLCanvasElement>;

  @ViewChild('trendChart')
  trendChart!: ElementRef<HTMLCanvasElement>;

  periods = ['Daily', 'Weekly', 'Monthly', 'Yearly'];

  selectedPeriod = 'Weekly';
  selectedDate = '';

  totalTasks = 0;
  completedTasks = 0;
  completion = 0;

  plannedTime = '0h 0m';
  actualTime = '0h 0m';

  private charts: { destroy(): void }[] = [];

  private subscription?: Subscription;

  constructor(
    private taskService: TaskService,
    private timerService: TimerService,
    private reportService: ReportService,
    private productivityService: ProductivityService
  ) {

    this.selectedDate = this.taskService.getDateKey();

  }

  ngAfterViewInit(): void {

    setTimeout(() => this.loadReports());

  }

  loadReports(): void {

    if (!this.selectedDate) return;

    this.subscription?.unsubscribe();

    const range = this.reportService.getDateRange(
      this.selectedPeriod,
      this.selectedDate
    );

    this.subscription = combineLatest([
      this.taskService.tasks$,
      this.timerService.activityHistory$
    ]).subscribe(([tasks, activities]) => {

      const filteredTasks = tasks.filter(task =>
        task.date >= range.start &&
        task.date <= range.end
      );

      const filteredActivities = activities.filter(item =>
        item.date >= range.start &&
        item.date <= range.end
      );

      this.totalTasks = filteredTasks.length;

      this.completedTasks = filteredTasks.filter(
        task => task.status === 'Completed'
      ).length;

      this.completion =
        this.taskService.getCompletionPercentage(filteredTasks);

      const plannedMinutes =
        this.taskService.getPlannedMinutes(filteredTasks);

      const actualSeconds =
        this.productivityService.getTotalSeconds(
          filteredActivities
        );

      this.plannedTime =
        this.taskService.formatMinutes(plannedMinutes);

      this.actualTime =
        this.productivityService.formatDuration(actualSeconds);

      this.charts.forEach(chart => chart.destroy());

      this.charts = [];

      // Productivity chart

      this.charts.push(
        new Chart(this.productivityChart.nativeElement, {

          type: 'doughnut',

          data: {
            labels: [
              'Productive',
              'Distraction',
              'Personal',
              'Rest',
              'Unclassified'
            ],

            datasets: [{
              data: [
                this.productivityService.getProductiveSeconds(filteredActivities),
                this.productivityService.getDistractionSeconds(filteredActivities),
                this.productivityService.getPersonalSeconds(filteredActivities),
                this.productivityService.getRestSeconds(filteredActivities),
                this.productivityService.getUnclassifiedSeconds(filteredActivities)
              ].map(seconds => seconds / 3600),

              backgroundColor: [
                '#22c55e',
                '#ef4444',
                '#8b5cf6',
                '#0ea5e9',
                '#94a3b8'
              ],

              borderWidth: 1
            }]
          },

          options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '70%',
            plugins: {
              legend: {
                position: 'bottom'
              }
            }
          }

        })
      );

      // Planned vs Actual Chart

      this.charts.push(
        new Chart(this.comparisonChart.nativeElement, {

          type: 'bar',

          data: {
            labels: ['Planned', 'Actual'],

            datasets: [{
              label: 'Hours',
              data: [
                plannedMinutes / 60,
                actualSeconds / 3600
              ],
              backgroundColor: [
                '#8b5cf6',
                '#22c55e'
              ],
              borderRadius: 10,
              maxBarThickness: 70
            }]
          },

          options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
              y: {
                beginAtZero: true
              }
            },
            plugins: {
              legend: {
                display: false
              }
            }
          }

        })
      );

      // Activity Trend Chart

      const labels: string[] = [];
      const values: number[] = [];

      const current = new Date(
        `${range.start}T00:00:00`
      );

      const end = new Date(
        `${range.end}T00:00:00`
      );

      while (current <= end) {

        const dateKey =
          this.taskService.getDateKey(current);

        const yearly = this.selectedPeriod === 'Yearly';

        const records = filteredActivities.filter(item =>
          yearly
            ? item.date.startsWith(dateKey.slice(0, 7))
            : item.date === dateKey
        );

        labels.push(
          current.toLocaleDateString(
            'en-IN',
            yearly
              ? { month: 'short' }
              : { day: 'numeric', month: 'short' }
          )
        );

        values.push(
          this.productivityService.getTotalSeconds(records)
          / 3600
        );

        if (yearly) {
          current.setMonth(current.getMonth() + 1);
        } else {
          current.setDate(current.getDate() + 1);
        }

      }

      this.charts.push(
        new Chart(this.trendChart.nativeElement, {

          type: 'line',

          data: {
            labels,

            datasets: [{
              label: 'Recorded Hours',
              data: values,
              borderColor: '#7551e9',
              backgroundColor: 'rgba(117,81,233,0.12)',
              fill: true,
              tension: 0.35,
              pointRadius: 4
            }]
          },

          options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
              y: {
                beginAtZero: true
              }
            }
          }

        })
      );

    });

  }

  ngOnDestroy(): void {

    this.subscription?.unsubscribe();

    this.charts.forEach(chart => chart.destroy());

  }

}
