export type TaskStatus = 'PENDING' | 'COMPLETED';
export interface Task {
  readonly Id: string;
  readonly Title: string;
  readonly Description: string;
  readonly Status: TaskStatus;
  readonly CreatedAt: Date;
  readonly Version: number;
}
export interface TaskPage {
  readonly Items: readonly Task[];
  readonly Page: number;
  readonly Size: number;
  readonly TotalElements: number;
  readonly TotalPages: number;
}
export interface TaskDraft {
  readonly Title: string;
  readonly Description: string;
  readonly Status?: TaskStatus;
}
