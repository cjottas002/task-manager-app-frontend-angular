import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NotificationService } from '../../../shared/ui/notification';
import { UiButton } from '../../../shared/ui/ui-button';
import { UiAlert, UiSpinner } from '../../../shared/ui/ui-feedback';
import { UiInput } from '../../../shared/ui/ui-input';
import { UiSelect, UiSelectOption } from '../../../shared/ui/ui-select';
import { UiTextarea } from '../../../shared/ui/ui-textarea';
import { TasksStore } from '../data-access/tasks.store';
import { Task } from '../domain/task.model';

@Component({
  selector: 'app-task-form-page',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    UiButton,
    UiAlert,
    UiSpinner,
    UiInput,
    UiSelect,
    UiTextarea,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<section class="form-page">
    <a class="back-link" routerLink="/tasks">← Volver a mis tareas</a>
    <header class="page-heading">
      <div>
        <p class="eyebrow">{{ IsEdit() ? 'Editar tarea' : 'Nueva tarea' }}</p>
        <h1>{{ IsEdit() ? 'Ajusta los detalles' : 'Ponlo por escrito' }}</h1>
        <p>
          {{
            IsEdit()
              ? 'Actualiza la tarea sin perder de vista su estado.'
              : 'Una tarea clara es el primer paso para terminarla.'
          }}
        </p>
      </div>
      <span class="form-page__number" aria-hidden="true">{{ IsEdit() ? '02' : '01' }}</span>
    </header>
    @if (Store.IsLoading()) {
      <div class="state-panel"><ui-spinner Label="Cargando tarea…" /></div>
    } @else {
      @if (Store.Error(); as error) {
        <ui-alert [Title]="error.Title" [Message]="error.Detail">
          @if (error.CanReload) {
            <button type="button" class="text-button" (click)="Reload()">
              Recargar la versión actual
            </button>
          }
        </ui-alert>
      }
      <form class="task-form" [formGroup]="Form" (ngSubmit)="Save()" novalidate>
        <div class="task-form__main">
          <ui-input
            Id="title"
            Label="Título"
            Placeholder="Por ejemplo, preparar la reunión semanal"
            [Control]="Title"
            [Error]="FieldError('title')"
            Hint="Sé concreto: una acción y un resultado."
          /><ui-textarea
            Id="description"
            Label="Descripción"
            Placeholder="Añade contexto, criterios o notas útiles…"
            [Control]="Description"
            [Error]="FieldError('description')"
          />
          @if (IsEdit()) {
            <ui-select Label="Estado" [Control]="Status" [Options]="StatusOptions" />
          }
        </div>
        <aside class="task-form__aside">
          <p class="eyebrow">Una buena tarea</p>
          <ol>
            <li><span>1</span>Empieza por un verbo de acción.</li>
            <li><span>2</span>Incluye el resultado esperado.</li>
            <li><span>3</span>Añade solo el contexto necesario.</li>
          </ol>
        </aside>
        <footer>
          <a class="ui-button ui-button--secondary" routerLink="/tasks">Cancelar</a
          ><ui-button Type="submit" [Loading]="Store.IsSaving()" [Disabled]="Form.invalid"
            >{{ IsEdit() ? 'Guardar cambios' : 'Crear tarea' }}
            <span aria-hidden="true">→</span></ui-button
          >
        </footer>
      </form>
    }
  </section>`,
})
export class TaskFormPage implements OnInit {
  readonly Store = inject(TasksStore);
  private readonly Route = inject(ActivatedRoute);
  private readonly Router = inject(Router);
  private readonly Notifications = inject(NotificationService);
  private readonly LoadedTask = signal<Task | null>(null);
  readonly TaskId = computed(() => this.Route.snapshot.paramMap.get('id'));
  readonly IsEdit = computed(() => Boolean(this.TaskId()));
  readonly Title = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.maxLength(150)],
  });
  readonly Description = new FormControl('', {
    nonNullable: true,
    validators: [Validators.maxLength(2000)],
  });
  readonly Status = new FormControl('PENDING', { nonNullable: true });
  readonly Form = new FormGroup({
    title: this.Title,
    description: this.Description,
    status: this.Status,
  });
  readonly StatusOptions: readonly UiSelectOption[] = [
    { Value: 'PENDING', Label: 'Pendiente' },
    { Value: 'COMPLETED', Label: 'Completada' },
  ];
  ngOnInit(): void {
    if (this.TaskId()) this.Reload();
  }
  Reload(): void {
    const id = this.TaskId();
    if (!id) return;
    this.Store.LoadById(id).subscribe({
      next: (task) => {
        this.LoadedTask.set(task);
        this.Form.setValue({
          title: task.Title,
          description: task.Description,
          status: task.Status,
        });
      },
      error: () => undefined,
    });
  }
  Save(): void {
    this.Form.markAllAsTouched();
    if (this.Form.invalid) return;
    const value = this.Form.getRawValue();
    const draft = {
      Title: value.title,
      Description: value.description,
      Status: value.status === 'COMPLETED' ? ('COMPLETED' as const) : ('PENDING' as const),
    };
    const task = this.LoadedTask();
    const operation = task ? this.Store.Update(task, draft) : this.Store.Create(draft);
    operation.subscribe({
      next: () => {
        this.Notifications.Show(task ? 'Cambios guardados.' : 'Tarea creada.');
        void this.Router.navigate(['/tasks']);
      },
      error: () => undefined,
    });
  }
  FieldError(field: 'title' | 'description'): string | null {
    const control = field === 'title' ? this.Title : this.Description;
    if (control.touched && control.hasError('required')) return 'El título es obligatorio.';
    if (control.touched && control.hasError('maxlength'))
      return field === 'title'
        ? 'El título no puede superar 150 caracteres.'
        : 'La descripción no puede superar 2000 caracteres.';
    return this.Store.Error()?.FieldErrors[field] ?? null;
  }
}
