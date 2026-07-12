import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { NotificationService } from '../../../shared/ui/notification';
import { UiBadge, UiAlert, UiSpinner } from '../../../shared/ui/ui-feedback';
import { UiDialog } from '../../../shared/ui/ui-dialog';
import { UiPagination } from '../../../shared/ui/ui-pagination';
import { UiSelect, UiSelectOption } from '../../../shared/ui/ui-select';
import { TasksStore } from '../data-access/tasks.store';
import { Task, TaskStatus } from '../domain/task.model';

@Component({
  selector: 'app-tasks-list-page',
  imports: [DatePipe, RouterLink, UiBadge, UiAlert, UiSpinner, UiDialog, UiPagination, UiSelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<section class="tasks-page">
      <header class="page-heading">
        <div>
          <p class="eyebrow">Tu mesa de trabajo</p>
          <h1>Mis tareas</h1>
          <p>Ordena lo que tienes entre manos y mantén el ritmo.</p>
        </div>
        <a class="ui-button ui-button--primary" routerLink="/tasks/new"
          ><span aria-hidden="true">＋</span> Nueva tarea</a
        >
      </header>
      <section class="task-summary" aria-label="Resumen">
        <div>
          <span class="task-summary__number">{{ Store.Page()?.TotalElements ?? 0 }}</span
          ><span>tareas en esta vista</span>
        </div>
        <div class="summary-rail" aria-hidden="true"><span></span><span></span><span></span></div>
        <ui-select Label="Mostrar" [Control]="Filter" [Options]="FilterOptions" />
      </section>
      @if (Store.Error(); as error) {
        <ui-alert [Title]="error.Title" [Message]="error.Detail">
          @if (error.CanReload) {
            <button class="text-button" type="button" (click)="Reload()">Recargar datos</button>
          }
        </ui-alert>
      }
      @if (Store.IsLoading()) {
        <div class="state-panel"><ui-spinner Label="Preparando tus tareas…" /></div>
      } @else if (Store.Tasks().length === 0) {
        <div class="state-panel state-panel--empty">
          <span aria-hidden="true">✓</span>
          <h2>{{ Filter.value ? 'No hay tareas con este estado' : 'Tu mesa está despejada' }}</h2>
          <p>
            {{
              Filter.value
                ? 'Cambia el filtro para ver otras tareas.'
                : 'Crea una tarea para empezar a organizar tu trabajo.'
            }}
          </p>
          <a class="ui-button ui-button--primary" routerLink="/tasks/new">Crear la primera tarea</a>
        </div>
      } @else {
        <div class="task-list" aria-live="polite">
          @for (task of Store.Tasks(); track task.Id; let index = $index) {
            <article class="task-card" [class.task-card--done]="task.Status === 'COMPLETED'">
              <span class="task-card__index">{{
                (Store.Page()!.Page * Store.Page()!.Size + index + 1).toString().padStart(2, '0')
              }}</span>
              <div class="task-card__body">
                <div class="task-card__top">
                  <ui-badge [Tone]="task.Status === 'PENDING' ? 'pending' : 'completed'">{{
                    task.Status === 'PENDING' ? 'Pendiente' : 'Completada'
                  }}</ui-badge
                  ><time [attr.datetime]="task.CreatedAt.toISOString()">{{
                    task.CreatedAt | date: 'd MMM y' : '' : 'es'
                  }}</time>
                </div>
                <h2>{{ task.Title }}</h2>
                <p>{{ task.Description || 'Sin descripción' }}</p>
              </div>
              <div class="task-card__actions">
                <button
                  type="button"
                  class="icon-action icon-action--toggle"
                  (click)="Toggle(task)"
                  [attr.aria-label]="
                    task.Status === 'PENDING' ? 'Completar ' + task.Title : 'Reabrir ' + task.Title
                  "
                >
                  {{ task.Status === 'PENDING' ? '✓' : '↶' }}</button
                ><button
                  type="button"
                  class="icon-action"
                  (click)="Edit(task)"
                  [attr.aria-label]="'Editar ' + task.Title"
                >
                  ✎</button
                ><button
                  type="button"
                  class="icon-action icon-action--danger"
                  (click)="AskDelete(task)"
                  [attr.aria-label]="'Eliminar ' + task.Title"
                >
                  ⌫
                </button>
              </div>
            </article>
          }
        </div>
        @if (Store.Page(); as page) {
          <ui-pagination
            [Page]="page.Page"
            [TotalPages]="page.TotalPages"
            (Changed)="ChangePage($event)"
          />
        }
      }
    </section>
    <ui-dialog
      [Open]="Boolean(PendingDelete())"
      Title="¿Eliminar esta tarea?"
      [Message]="
        'Se eliminará «' + (PendingDelete()?.Title ?? '') + '». Esta acción no se puede deshacer.'
      "
      (Cancelled)="PendingDelete.set(null)"
      (Confirmed)="ConfirmDelete()"
    />`,
})
export class TasksListPage implements OnInit {
  readonly Store = inject(TasksStore);
  private readonly Router = inject(Router);
  private readonly DestroyRef = inject(DestroyRef);
  private readonly Notifications = inject(NotificationService);
  readonly Filter = new FormControl('', { nonNullable: true });
  readonly PendingDelete = signal<Task | null>(null);
  readonly Boolean = Boolean;
  readonly FilterOptions: readonly UiSelectOption[] = [
    { Value: '', Label: 'Todas las tareas' },
    { Value: 'PENDING', Label: 'Pendientes' },
    { Value: 'COMPLETED', Label: 'Completadas' },
  ];
  ngOnInit(): void {
    this.Store.Load();
    this.Filter.valueChanges
      .pipe(takeUntilDestroyed(this.DestroyRef))
      .subscribe(() => this.Store.Load(0, 20, this.Status()));
  }
  Reload(): void {
    this.Store.Load(this.Store.Page()?.Page ?? 0, 20, this.Status());
  }
  ChangePage(page: number): void {
    this.Store.Load(page, 20, this.Status());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  Toggle(task: Task): void {
    this.Store.Toggle(task).subscribe({
      next: (updated) =>
        this.Notifications.Show(
          updated.Status === 'COMPLETED' ? 'Tarea completada.' : 'Tarea reabierta.',
        ),
      error: () => undefined,
    });
  }
  Edit(task: Task): void {
    void this.Router.navigate(['/tasks', task.Id, 'edit']);
  }
  AskDelete(task: Task): void {
    this.PendingDelete.set(task);
  }
  ConfirmDelete(): void {
    const task = this.PendingDelete();
    if (!task) return;
    this.Store.Delete(task).subscribe({
      next: () => {
        this.PendingDelete.set(null);
        this.Notifications.Show('Tarea eliminada.');
      },
      error: () => this.PendingDelete.set(null),
    });
  }
  private Status(): TaskStatus | undefined {
    const value = this.Filter.value;
    return value === 'PENDING' || value === 'COMPLETED' ? value : undefined;
  }
}
