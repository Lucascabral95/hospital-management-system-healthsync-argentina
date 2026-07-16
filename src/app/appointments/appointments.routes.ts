import { Routes } from "@angular/router";

const appointMentsRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/app-appointments/app-appointments.component'),
    data: { title: 'Citas médicas', headerMode: 'top' },
  }, {
    path: "**",
    redirectTo: '',
  }
]

export default appointMentsRoutes;
