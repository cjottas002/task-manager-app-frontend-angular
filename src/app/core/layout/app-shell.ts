import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthStore } from '../auth/auth.store';
import { UiNotifications } from '../../shared/ui/notification';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, UiNotifications],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="app-shell">
    <header class="app-header">
      <a class="brand" routerLink="/tasks"
        ><span class="brand__mark">T/M</span><span>Task Manager</span></a
      >
      <nav aria-label="Navegación principal">
        <a
          routerLink="/tasks"
          routerLinkActive="is-active"
          [routerLinkActiveOptions]="{ exact: true }"
          >Mis tareas</a
        ><a routerLink="/tasks/new" routerLinkActive="is-active">Nueva tarea</a>
      </nav>
      <div class="user-menu">
        <span class="user-menu__avatar" aria-hidden="true">{{
          Store.User()?.Username?.charAt(0)?.toUpperCase() || 'D'
        }}</span
        ><span
          ><strong>{{ Store.User()?.Username || 'demo' }}</strong
          ><small>{{ Store.User()?.Role || 'USER' }}</small></span
        ><button type="button" (click)="Logout()">Salir <span aria-hidden="true">↗</span></button>
      </div>
    </header>
    <main class="app-main"><router-outlet /></main>
    <ui-notifications />
  </div>`,
})
export class AppShell implements OnInit {
  readonly Store = inject(AuthStore);
  ngOnInit(): void {
    if (!this.Store.User()) this.Store.RestoreUser().subscribe();
  }
  Logout(): void {
    this.Store.Logout().subscribe({ error: () => undefined });
  }
}
