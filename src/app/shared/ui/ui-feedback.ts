import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'ui-spinner',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span class="ui-spinner" role="status"
    ><span aria-hidden="true"></span><span>{{ Label() }}</span></span
  >`,
})
export class UiSpinner {
  readonly Label = input('Cargando…');
}

@Component({
  selector: 'ui-alert',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<section [class]="'ui-alert ui-alert--' + Tone()" role="alert">
    <strong>{{ Title() }}</strong>
    <p>{{ Message() }}</p>
    <ng-content />
  </section>`,
})
export class UiAlert {
  readonly Title = input.required<string>();
  readonly Message = input.required<string>();
  readonly Tone = input<'error' | 'info' | 'success'>('error');
}

@Component({
  selector: 'ui-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span [class]="'ui-badge ui-badge--' + Tone()"
    ><span aria-hidden="true"></span><ng-content
  /></span>`,
})
export class UiBadge {
  readonly Tone = input<'pending' | 'completed'>('pending');
}
