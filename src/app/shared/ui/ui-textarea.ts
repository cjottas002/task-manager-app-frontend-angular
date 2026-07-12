import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'ui-textarea',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<label class="ui-field"
    ><span class="ui-field__label">{{ Label() }}</span>
    <textarea
      class="ui-field__control ui-field__textarea"
      [formControl]="Control()"
      [placeholder]="Placeholder()"
      [attr.aria-describedby]="Error() ? Id() + '-error' : null"
    ></textarea>
    <span class="ui-field__meta"
      ><small [class.ui-field__error]="Error()">{{ Error() || Hint() }}</small
      ><small>{{ Control().value.length }} / {{ MaxLength() }}</small></span
    >
  </label>`,
})
export class UiTextarea {
  readonly Id = input.required<string>();
  readonly Label = input.required<string>();
  readonly Control = input.required<FormControl<string>>();
  readonly Placeholder = input('');
  readonly Hint = input('Opcional');
  readonly Error = input<string | null>(null);
  readonly MaxLength = input(2000);
}
