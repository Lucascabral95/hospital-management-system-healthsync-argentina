import { Component, input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'toast-component',
  imports: [],
  templateUrl: './toast-component.component.html',
})
export class ToastComponentComponent {

  toast = input.required<{ message: string, codeStatus: number }>();

}
