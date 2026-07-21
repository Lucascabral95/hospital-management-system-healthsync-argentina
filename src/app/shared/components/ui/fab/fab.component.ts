import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ui-fab',
  standalone: true,
  templateUrl: './fab.component.html',
})
export class UiFabComponent {
  icon = input<string>('fa-plus');
  ariaLabel = input<string>('Agregar');

  clicked = output<void>();
}
