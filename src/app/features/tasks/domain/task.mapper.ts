import {
  CreateTaskRequestDto,
  TaskPageResponseDto,
  TaskResponseDto,
  UpdateTaskRequestDto,
} from '../data-access/task.dto';
import { Task, TaskDraft, TaskPage } from './task.model';
export function MapTask(dto: TaskResponseDto): Task {
  return {
    Id: dto.id,
    Title: dto.title,
    Description: dto.description,
    Status: dto.status,
    CreatedAt: new Date(dto.createdAt),
    Version: dto.version,
  };
}
export function MapTaskPage(dto: TaskPageResponseDto): TaskPage {
  return {
    Items: dto.items.map(MapTask),
    Page: dto.page,
    Size: dto.size,
    TotalElements: dto.totalElements,
    TotalPages: dto.totalPages,
  };
}
export function MapCreateRequest(draft: TaskDraft): CreateTaskRequestDto {
  return { title: draft.Title.trim(), description: draft.Description.trim() };
}
export function MapUpdateRequest(draft: TaskDraft): UpdateTaskRequestDto {
  return {
    title: draft.Title.trim(),
    description: draft.Description.trim(),
    status: draft.Status ?? 'PENDING',
  };
}
