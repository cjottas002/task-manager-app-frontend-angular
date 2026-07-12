import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'ui-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<button
    [attr.type]="Type()"
    [class]="'ui-button ui-button--' + Variant()"
    [disabled]="Disabled() || Loading()"
  >
    @if (Loading()) {
      <span class="ui-button__spinner" aria-hidden="true"></span>
    }
    <ng-content />
  </button>`,
})
export class UiButton {
  readonly Type = input<'button' | 'submit'>('button');
  readonly Variant = input<'primary' | 'secondary' | 'danger' | 'ghost'>('primary');
  readonly Disabled = input(false);
  readonly Loading = input(false);
}
