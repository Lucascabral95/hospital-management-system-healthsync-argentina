import { Location } from '@angular/common';
import { Component, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';

export type MobileHeaderMode = 'top' | 'detail';

@Component({
  selector: 'mobile-header',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './mobile-header.component.html',
})
export class MobileHeaderComponent {
  private location = inject(Location);

  mode = input<MobileHeaderMode>('top');
  title = input<string>('');
  darkMode = input<boolean>(false);

  toggleDarkMode = output<void>();
  openSearch = output<void>();

  goBack() {
    this.location.back();
  }
}
