import { Routes } from '@angular/router';
import { AuthGuard, GuestGuard } from './core/auth/auth.guards';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [GuestGuard],
    loadComponent: () =>
      import('./features/authentication/pages/login.page').then((m) => m.LoginPage),
    title: 'Acceso · Task Manager',
  },
  {
    path: '',
    canActivate: [AuthGuard],
    loadComponent: () => import('./core/layout/app-shell').then((m) => m.AppShell),
    children: [
      {
        path: 'tasks',
        loadComponent: () =>
          import('./features/tasks/pages/tasks-list.page').then((m) => m.TasksListPage),
        title: 'Mis tareas · Task Manager',
      },
      {
        path: 'tasks/new',
        loadComponent: () =>
          import('./features/tasks/pages/task-form.page').then((m) => m.TaskFormPage),
        title: 'Nueva tarea · Task Manager',
      },
      {
        path: 'tasks/:id/edit',
        loadComponent: () =>
          import('./features/tasks/pages/task-form.page').then((m) => m.TaskFormPage),
        title: 'Editar tarea · Task Manager',
      },
      { path: '', pathMatch: 'full', redirectTo: 'tasks' },
    ],
  },
  { path: '**', redirectTo: 'tasks' },
];
