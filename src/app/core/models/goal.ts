export interface Goal {
  id: string;
  title: string;
  type: 'Daily' | 'Weekly' | 'Monthly' | 'Yearly';
  target: number;
  achieved: number;
  deadline: string;
}
