import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

export interface UiSelectOption {
  readonly Value: string;
  readonly Label: string;
}
@Component({
  selector: 'ui-select',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<label class="ui-field"
    ><span class="ui-field__label">{{ Label() }}</span
    ><select class="ui-field__control" [formControl]="Control()">
      @for (option of Options(); track option.Value) {
        <option [value]="option.Value">{{ option.Label }}</option>
      }
    </select></label
  >`,
})
export class UiSelect {
  readonly Label = input.required<string>();
  readonly Control = input.required<FormControl<string>>();
  readonly Options = input.required<readonly UiSelectOption[]>();
}
