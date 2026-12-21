import { Component } from '@angular/core';

interface Job {
  id: string;
  company: string;
  role: string;
  appliedDate: string;
  interviewDate: string;
  status: string;
  link: string;
  notes: string;
}

@Component({
  selector: 'app-career',
  templateUrl: './career.component.html',
  styleUrls: ['./career.component.css']
})
export class CareerComponent {

  showForm = false;

  selectedFilter = 'All';

  statuses = [
    'Applied',
    'Shortlisted',
    'Interview Scheduled',
    'Selected',
    'Rejected',
    'On Hold'
  ];

  jobs: Job[] = JSON.parse(
    localStorage.getItem('dt-jobs') || '[]'
  );

  job = this.emptyJob();

  emptyJob(): Job {
    return {
      id: '',
      company: '',
      role: '',
      appliedDate: '',
      interviewDate: '',
      status: 'Applied',
      link: '',
      notes: ''
    };
  }

  openForm(): void {
    this.job = this.emptyJob();
    this.showForm = true;
  }

  saveJob(): void {

    if (
      !this.job.company.trim() ||
      !this.job.role.trim() ||
      !this.job.appliedDate
    ) return;

    if (this.job.id) {

      this.jobs = this.jobs.map(item =>
        item.id === this.job.id
          ? { ...this.job }
          : item
      );

    } else {

      this.jobs.unshift({
        ...this.job,
        id: crypto.randomUUID()
      });

    }

    this.saveData();
    this.showForm = false;
    this.selectedFilter = 'All';
  }

  editJob(job: Job): void {
    this.job = { ...job };
    this.showForm = true;
  }

  deleteJob(id: string): void {

    if (confirm('Delete this application?')) {

      this.jobs = this.jobs.filter(
        job => job.id !== id
      );

      this.saveData();
    }
  }

  get filteredJobs(): Job[] {

    return this.selectedFilter === 'All'
      ? this.jobs
      : this.jobs.filter(
          job => job.status === this.selectedFilter
        );
  }

  getCount(status: string): number {

    return this.jobs.filter(
      job => job.status === status
    ).length;

  }

  saveData(): void {

    localStorage.setItem(
      'dt-jobs',
      JSON.stringify(this.jobs)
    );

  }
}
