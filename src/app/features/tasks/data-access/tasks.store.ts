import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, finalize, map, tap, throwError } from 'rxjs';
import { AppError, MapHttpError } from '../../../core/http/api-problem';
import { MapCreateRequest, MapTask, MapTaskPage, MapUpdateRequest } from '../domain/task.mapper';
import { Task, TaskDraft, TaskPage, TaskStatus } from '../domain/task.model';
import { TasksApi } from './tasks.api';

@Injectable({ providedIn: 'root' })
export class TasksStore {
  private readonly Api = inject(TasksApi);
  private readonly PageState = signal<TaskPage | null>(null);
  private readonly SelectedState = signal<Task | null>(null);
  private readonly LoadingState = signal(false);
  private readonly SavingState = signal(false);
  private readonly ErrorState = signal<AppError | null>(null);
  readonly Page = this.PageState.asReadonly();
  readonly Tasks = computed(() => this.PageState()?.Items ?? []);
  readonly Selected = this.SelectedState.asReadonly();
  readonly IsLoading = this.LoadingState.asReadonly();
  readonly IsSaving = this.SavingState.asReadonly();
  readonly Error = this.ErrorState.asReadonly();
  Load(page = 0, size = 20, status?: TaskStatus): void {
    this.LoadingState.set(true);
    this.ErrorState.set(null);
    this.Api.FindAll(page, size, status)
      .pipe(
        map(MapTaskPage),
        finalize(() => this.LoadingState.set(false)),
      )
      .subscribe({
        next: (result) => this.PageState.set(result),
        error: (error) => this.ErrorState.set(MapHttpError(error)),
      });
  }
  LoadById(id: string): Observable<Task> {
    this.LoadingState.set(true);
    this.ErrorState.set(null);
    return this.Api.FindById(id).pipe(
      map((response) => MapTask(response.body!)),
      tap((task) => this.SelectedState.set(task)),
      catchError((error) => this.Handle(error)),
      finalize(() => this.LoadingState.set(false)),
    );
  }
  Create(draft: TaskDraft): Observable<Task> {
    this.SavingState.set(true);
    this.ErrorState.set(null);
    return this.Api.Create(MapCreateRequest(draft)).pipe(
      map((response) => MapTask(response.body!)),
      catchError((error) => this.Handle(error)),
      finalize(() => this.SavingState.set(false)),
    );
  }
  Update(task: Task, draft: TaskDraft): Observable<Task> {
    this.SavingState.set(true);
    this.ErrorState.set(null);
    return this.Api.Update(task.Id, task.Version, MapUpdateRequest(draft)).pipe(
      map(MapTask),
      tap((result) => this.SelectedState.set(result)),
      catchError((error) => this.Handle(error)),
      finalize(() => this.SavingState.set(false)),
    );
  }
  Toggle(task: Task): Observable<Task> {
    const status: TaskStatus = task.Status === 'PENDING' ? 'COMPLETED' : 'PENDING';
    return this.Api.UpdateStatus(task.Id, task.Version, { status }).pipe(
      map(MapTask),
      tap((updated) => this.Replace(updated)),
      catchError((error) => this.Handle(error)),
    );
  }
  Delete(task: Task): Observable<void> {
    return this.Api.Delete(task.Id, task.Version).pipe(
      tap(() => this.Remove(task.Id)),
      catchError((error) => this.Handle(error)),
    );
  }
  ClearError(): void {
    this.ErrorState.set(null);
  }
  private Replace(updated: Task): void {
    this.PageState.update((page) =>
      page
        ? { ...page, Items: page.Items.map((item) => (item.Id === updated.Id ? updated : item)) }
        : page,
    );
  }
  private Remove(id: string): void {
    this.PageState.update((page) =>
      page
        ? {
            ...page,
            Items: page.Items.filter((item) => item.Id !== id),
            TotalElements: Math.max(0, page.TotalElements - 1),
          }
        : page,
    );
  }
  private Handle(error: unknown): Observable<never> {
    const mapped = MapHttpError(error);
    this.ErrorState.set(mapped);
    return throwError(() => mapped);
  }
}
