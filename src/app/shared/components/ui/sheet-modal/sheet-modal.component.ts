import { Component, input, model, ChangeDetectionStrategy } from '@angular/core';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ui-sheet-modal',
  standalone: true,
  templateUrl: './sheet-modal.component.html',
})
export class UiSheetModalComponent {
  open = model.required<boolean>();
  title = input<string>('');

  close() {
    this.open.set(false);
  }
}
