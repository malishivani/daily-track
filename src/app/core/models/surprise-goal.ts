export interface SurpriseGoal {
  id: number;
  title: string;
  description: string;
  category: string;
  duration: number;
}

export interface DailySurprise {
  date: string;
  goal: SurpriseGoal;
  revealed: boolean;
  completed: boolean;
}
