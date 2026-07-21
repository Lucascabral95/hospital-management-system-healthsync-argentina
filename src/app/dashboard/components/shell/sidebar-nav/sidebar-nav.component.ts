import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NavItem } from '../nav-config';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'sidebar-nav',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar-nav.component.html',
})
export class SidebarNavComponent {
  items = input.required<NavItem[]>();
  darkMode = input<boolean>(false);

  toggleDarkMode = output<void>();
  logout = output<void>();
}
