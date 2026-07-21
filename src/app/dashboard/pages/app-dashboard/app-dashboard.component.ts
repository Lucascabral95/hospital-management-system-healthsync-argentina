import { Component, computed, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Router, RouterOutlet, Data } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import ServiceAuth from '../../../auth/service/auth.service';
import { environment } from '../../../../environments/environment';
import ModalSearchComponentComponent from '../../../shared/components/modal-search/modal-search-component/modal-search-component.component';
import { SidebarNavComponent } from '../../components/shell/sidebar-nav/sidebar-nav.component';
import { MobileHeaderComponent } from '../../components/shell/mobile-header/mobile-header.component';
import { DesktopHeaderComponent } from '../../components/shell/desktop-header/desktop-header.component';
import { BottomTabBarComponent } from '../../components/shell/bottom-tab-bar/bottom-tab-bar.component';
import { DashboardRole, getNavItemsForRole } from '../../components/shell/nav-config';

const THEME_DARK_MODE = environment.themeDarkMode;
const THEME_LIGHT_MODE = environment.themeLightMode;

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-app-dashboard',
  imports: [
    RouterOutlet,
    ModalSearchComponentComponent,
    SidebarNavComponent,
    MobileHeaderComponent,
    DesktopHeaderComponent,
    BottomTabBarComponent,
  ],
  templateUrl: './app-dashboard.component.html',
})
export class AppDashboardComponent {
  authService = inject(ServiceAuth);
  router = inject(Router);
  route = inject(ActivatedRoute);

  role = signal<DashboardRole>((this.authService.rolePersonal() as DashboardRole) ?? 'DOCTOR');
  navItems = computed(() => getNavItemsForRole(this.role()));

  darkMode = signal<boolean>(localStorage.getItem('darkMode') === 'true');
  isOpenSearch = signal<boolean>(false);

  private routeData = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map(() => this.getLeafData(this.route)),
      startWith(this.getLeafData(this.route))
    ),
    { initialValue: {} as Data }
  );

  headerTitle = computed(() => (this.routeData()['title'] as string) ?? '');
  headerMode = computed(() => (this.routeData()['headerMode'] as 'top' | 'detail') ?? 'top');

  constructor() {
    document.documentElement.setAttribute(
      'data-theme',
      this.darkMode() ? THEME_LIGHT_MODE : THEME_DARK_MODE
    );
  }

  private getLeafData(route: ActivatedRoute): Data {
    let current = route;
    while (current.firstChild) {
      current = current.firstChild;
    }
    return current.snapshot?.data ?? {};
  }

  toggleDarkMode() {
    this.darkMode.set(!this.darkMode());
    localStorage.setItem('darkMode', this.darkMode() ? 'true' : 'false');
    document.documentElement.setAttribute('data-theme', !this.darkMode() ? THEME_DARK_MODE : THEME_LIGHT_MODE);
  }

  logout() {
    this.authService.logout();
  }
}
