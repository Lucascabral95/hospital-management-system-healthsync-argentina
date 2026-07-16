import { Component, input, model } from '@angular/core';

@Component({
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
