import { Component, input, output } from '@angular/core';

@Component({
  selector: 'ui-fab',
  standalone: true,
  templateUrl: './fab.component.html',
})
export class UiFabComponent {
  icon = input<string>('fa-plus');
  ariaLabel = input<string>('Agregar');

  clicked = output<void>();
}
