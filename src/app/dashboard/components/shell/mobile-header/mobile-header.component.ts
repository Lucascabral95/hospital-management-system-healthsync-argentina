import { Location } from '@angular/common';
import { Component, inject, input, output, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NotificationBellComponent } from '../../../../notifications/components/notification-bell/notification-bell.component';

export type MobileHeaderMode = 'top' | 'detail';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mobile-header',
  standalone: true,
  imports: [RouterLink, NotificationBellComponent],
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
