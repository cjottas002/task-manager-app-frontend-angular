import {
  ChangeDetectionStrategy,
  Component,
  Injectable,
  computed,
  inject,
  signal,
} from '@angular/core';

export interface Notification {
  readonly Id: number;
  readonly Message: string;
  readonly Tone: 'success' | 'error' | 'info';
}
@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly State = signal<readonly Notification[]>([]);
  private NextId = 0;
  readonly Items = this.State.asReadonly();
  Show(message: string, tone: Notification['Tone'] = 'success'): void {
    const item = { Id: ++this.NextId, Message: message, Tone: tone } as const;
    this.State.update((items) => [...items, item]);
    setTimeout(() => this.Dismiss(item.Id), 4500);
  }
  Dismiss(id: number): void {
    this.State.update((items) => items.filter((item) => item.Id !== id));
  }
}
@Component({
  selector: 'ui-notifications',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<aside class="notifications" aria-live="polite" aria-atomic="true">
    @for (item of Items(); track item.Id) {
      <div [class]="'notification notification--' + item.Tone">
        <span>{{ item.Message }}</span
        ><button type="button" (click)="Service.Dismiss(item.Id)" aria-label="Cerrar notificación">
          ×
        </button>
      </div>
    }
  </aside>`,
})
export class UiNotifications {
  readonly Service = inject(NotificationService);
  readonly Items = computed(() => this.Service.Items());
}
