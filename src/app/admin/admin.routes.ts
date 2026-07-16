import { Routes } from "@angular/router";
import AppAdminComponent from "./pages/app-admin/app-admin.component";

const adminRoutes: Routes = [
  {
    path: '',
    component: AppAdminComponent,
    children: [
      {
        path: '',
        redirectTo: 'doctors',
        pathMatch: 'full'
      },
      {
        path: 'doctors',
        loadComponent: () => import('../doctors/pages/app-doctors/app-doctors.component'),
        data: { title: 'Doctores', headerMode: 'top' },
      },
      {
        path: 'doctors/id/:id',
        loadComponent: () => import('../doctors/pages/app-doctors/app-doctors.component'),
        data: { title: 'Doctores', headerMode: 'detail' },
      },
      {
        path: 'patients',
        loadComponent: () => import('../patients/pages/app-patients/app-patients.component'),
        data: { title: 'Pacientes', headerMode: 'top', adminMode: true },
      },
      {
        path: 'interments',
        loadComponent: () => import('../interment/pages/interment-app/interment-app.component'),
        data: { title: 'Internaciones', headerMode: 'top' },
      },
      {
        path: 'appointments',
        loadComponent: () => import('../appointments/pages/admin-appointments-table/admin-appointments-table.component'),
        data: { title: 'Citas médicas', headerMode: 'top' },
      }
    ]
  }
];

export default adminRoutes;
