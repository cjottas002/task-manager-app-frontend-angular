export type TaskStatusDto = 'PENDING' | 'COMPLETED';
export interface TaskResponseDto {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly status: TaskStatusDto;
  readonly createdAt: string;
  readonly version: number;
}
export interface TaskPageResponseDto {
  readonly items: readonly TaskResponseDto[];
  readonly page: number;
  readonly size: number;
  readonly totalElements: number;
  readonly totalPages: number;
}
export interface CreateTaskRequestDto {
  readonly title: string;
  readonly description: string;
}
export interface UpdateTaskRequestDto {
  readonly title: string;
  readonly description: string;
  readonly status: TaskStatusDto;
}
export interface UpdateTaskStatusRequestDto {
  readonly status: TaskStatusDto;
}
