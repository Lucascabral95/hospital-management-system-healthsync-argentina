import { Component, input, model } from '@angular/core';

export interface SegmentedOption {
  label: string;
  value: string;
}

@Component({
  selector: 'ui-segmented-control',
  standalone: true,
  templateUrl: './segmented-control.component.html',
})
export class UiSegmentedControlComponent {
  options = input.required<SegmentedOption[]>();
  value = model.required<string>();

  select(optionValue: string) {
    this.value.set(optionValue);
  }
}
