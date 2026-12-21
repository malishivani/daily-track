export type ComparisonStatus =
  'On Time' |
  'Under Plan' |
  'Overtime' |
  'Not Recorded' |
  'Unplanned' |
  'Skipped' |
  'Other Date or Deleted';

export interface TimeComparison {

  id: string;

  title: string;

  category: string;

  plannedSeconds: number;

  actualSeconds: number;

  differenceSeconds: number;

  percentage: number;

  status: ComparisonStatus;

  isPlanned: boolean;

}

export interface ComparisonSummary {

  totalPlannedSeconds: number;

  totalActualSeconds: number;

  totalOvertimeSeconds: number;

  totalUnusedSeconds: number;

  totalUnplannedSeconds: number;

  plannedTaskCount: number;

  unplannedActivityCount: number;

  notRecordedCount: number;

}
