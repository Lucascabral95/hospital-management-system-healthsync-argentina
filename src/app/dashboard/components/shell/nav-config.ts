export interface NavItem {
  icon: string;
  label: string;
  route: string;
  showInBottomTab: boolean;
  showInMore: boolean;
}

export type DashboardRole = 'ADMIN' | 'DOCTOR' | 'PATIENT';

export const NAV_ADMIN: NavItem[] = [
  { icon: 'fa-solid fa-user-tie', label: 'Admin', route: '/admin', showInBottomTab: true, showInMore: false },
  { icon: 'fa-solid fa-user-injured', label: 'Pacientes', route: '/patients', showInBottomTab: true, showInMore: false },
  { icon: 'fas fa-bed', label: 'Internación', route: '/interments', showInBottomTab: true, showInMore: false },
  { icon: 'fa-solid fa-calendar-check', label: 'Citas Médicas', route: '/appointments', showInBottomTab: true, showInMore: false },
  { icon: 'fa-solid fa-chart-line', label: 'Inteligencia', route: '/insights', showInBottomTab: false, showInMore: true },
  { icon: 'fa-solid fa-user', label: 'Mi Perfil', route: '/doctors/detail', showInBottomTab: false, showInMore: true },
];

export const NAV_DOCTOR: NavItem[] = [
  { icon: 'fa-solid fa-user-injured', label: 'Pacientes', route: '/patients', showInBottomTab: true, showInMore: false },
  { icon: 'fas fa-bed', label: 'Internación', route: '/interments', showInBottomTab: true, showInMore: false },
  { icon: 'fa-solid fa-calendar-check', label: 'Citas Médicas', route: '/appointments', showInBottomTab: true, showInMore: false },
  { icon: 'fa-solid fa-chart-line', label: 'Inteligencia', route: '/insights', showInBottomTab: false, showInMore: true },
  { icon: 'fa-solid fa-user', label: 'Mi Perfil', route: '/doctors/detail', showInBottomTab: true, showInMore: false },
];

export const NAV_PATIENT: NavItem[] = [
  { icon: 'fa-solid fa-heart-pulse', label: 'Mi salud', route: '/patients/detail', showInBottomTab: true, showInMore: false },
  { icon: 'fas fa-bed', label: 'Mi internación', route: '/interments/detail', showInBottomTab: true, showInMore: false },
];

export function getNavItemsForRole(role: DashboardRole): NavItem[] {
  switch (role) {
    case 'ADMIN':
      return NAV_ADMIN;
    case 'PATIENT':
      return NAV_PATIENT;
    case 'DOCTOR':
    default:
      return NAV_DOCTOR;
  }
}
