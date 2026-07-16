import { Component, input, output } from '@angular/core';
import { DashboardRole } from '../nav-config';

@Component({
  selector: 'desktop-header',
  standalone: true,
  templateUrl: './desktop-header.component.html',
})
export class DesktopHeaderComponent {
  title = input<string>('');
  role = input<DashboardRole>('DOCTOR');

  openSearch = output<void>();
}
