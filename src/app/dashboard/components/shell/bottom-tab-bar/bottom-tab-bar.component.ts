import { Component, computed, input, output, signal, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NavItem } from '../nav-config';
import { UiSheetModalComponent } from '../../../../shared/components/ui/sheet-modal/sheet-modal.component';
import { UiListRowComponent } from '../../../../shared/components/ui/list-row/list-row.component';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'bottom-tab-bar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, UiSheetModalComponent, UiListRowComponent],
  templateUrl: './bottom-tab-bar.component.html',
})
export class BottomTabBarComponent {
  items = input.required<NavItem[]>();

  logout = output<void>();

  moreOpen = signal<boolean>(false);

  primaryItems = computed(() => this.items().filter((item) => item.showInBottomTab));
  overflowItems = computed(() => this.items().filter((item) => !item.showInBottomTab));

  onMoreItemClick() {
    this.moreOpen.set(false);
  }

  onLogout() {
    this.moreOpen.set(false);
    this.logout.emit();
  }
}
