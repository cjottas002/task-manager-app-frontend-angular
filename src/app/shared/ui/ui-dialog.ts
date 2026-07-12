import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'ui-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `@if (Open()) {
    <div class="ui-dialog-backdrop">
      <section
        class="ui-dialog"
        role="alertdialog"
        aria-modal="true"
        [attr.aria-labelledby]="Id() + '-title'"
      >
        <span class="ui-dialog__mark" aria-hidden="true">!</span>
        <h2 [id]="Id() + '-title'">{{ Title() }}</h2>
        <p>{{ Message() }}</p>
        <div class="ui-dialog__actions">
          <button class="ui-button ui-button--secondary" type="button" (click)="Cancelled.emit()">
            Cancelar</button
          ><button class="ui-button ui-button--danger" type="button" (click)="Confirmed.emit()">
            {{ ConfirmLabel() }}
          </button>
        </div>
      </section>
    </div>
  }`,
})
export class UiDialog {
  readonly Id = input('confirm-dialog');
  readonly Open = input(false);
  readonly Title = input.required<string>();
  readonly Message = input.required<string>();
  readonly ConfirmLabel = input('Eliminar');
  readonly Confirmed = output<void>();
  readonly Cancelled = output<void>();
}
