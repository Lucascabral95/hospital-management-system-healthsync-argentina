import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import ServiceAuth from '../../../auth/service/auth.service';
import { ServiceAdminService } from '../../../admin/service/service-admin.service';
import { AllResourceCount } from '../../../admin/interfaces/all-resources-count.interface';
import { UiStatCardComponent } from '../../../shared/components/ui/stat-card/stat-card.component';
import { UiCardComponent } from '../../../shared/components/ui/card/card.component';

interface QuickLink {
  icon: string;
  label: string;
  route: string;
}

@Component({
  selector: 'app-home',
  imports: [RouterLink, UiStatCardComponent, UiCardComponent],
  templateUrl: './home.component.html',
})
export default class HomeComponent {
  private authService = inject(ServiceAuth);
  private serviceAdmin = inject(ServiceAdminService);

  role = signal<string | null | undefined>(this.authService.rolePersonal());
  fullName = signal<string | undefined>(this.authService.getLocalStorage()?.full_name);

  counts = signal<AllResourceCount | null>(null);
  loadingCounts = signal<boolean>(true);
  errorCounts = signal<HttpErrorResponse | null>(null);

  isAdmin = computed(() => this.role() === 'ADMIN');

  quickLinks = computed<QuickLink[]>(() => {
    const links: QuickLink[] = [];

    if (this.isAdmin()) {
      links.push({ icon: 'fa-solid fa-user-tie', label: 'Administración', route: '/admin' });
    }

    links.push(
      { icon: 'fa-solid fa-user-injured', label: 'Pacientes', route: '/patients' },
      { icon: 'fas fa-bed', label: 'Internaciones', route: '/interments' },
      { icon: 'fa-solid fa-calendar-check', label: 'Citas médicas', route: '/appointments' },
      { icon: 'fa-solid fa-user', label: 'Mi perfil', route: '/doctors/detail' },
    );

    return links;
  });

  constructor() {
    this.serviceAdmin.getAllCountResource().subscribe({
      next: (res) => {
        this.counts.set(res);
        this.loadingCounts.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.errorCounts.set(err);
        this.loadingCounts.set(false);
      },
    });
  }
}
