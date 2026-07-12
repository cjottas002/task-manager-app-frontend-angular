import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'ui-input',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<label class="ui-field"
    ><span class="ui-field__label">{{ Label() }}</span>
    <input
      class="ui-field__control"
      [type]="Type()"
      [formControl]="Control()"
      [autocomplete]="Autocomplete()"
      [placeholder]="Placeholder()"
      [attr.aria-describedby]="Error() ? Id() + '-error' : null"
    />
    @if (Hint() && !Error()) {
      <small class="ui-field__hint">{{ Hint() }}</small>
    }
    @if (Error()) {
      <small class="ui-field__error" [id]="Id() + '-error'">{{ Error() }}</small>
    }
  </label>`,
})
export class UiInput {
  readonly Id = input.required<string>();
  readonly Label = input.required<string>();
  readonly Control = input.required<FormControl<string>>();
  readonly Type = input<'text' | 'password'>('text');
  readonly Autocomplete = input('off');
  readonly Placeholder = input('');
  readonly Hint = input('');
  readonly Error = input<string | null>(null);
}
