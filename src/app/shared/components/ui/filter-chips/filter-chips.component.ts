import { Component, input, model, ChangeDetectionStrategy } from '@angular/core';

export interface FilterChipOption {
  label: string;
  value: string;
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ui-filter-chips',
  standalone: true,
  templateUrl: './filter-chips.component.html',
})
export class UiFilterChipsComponent {
  options = input.required<FilterChipOption[]>();
  value = model.required<string>();

  select(optionValue: string) {
    this.value.set(optionValue);
  }
}
