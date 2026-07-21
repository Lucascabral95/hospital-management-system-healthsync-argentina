import { Routes } from '@angular/router';
import { AppDashboardComponent } from './dashboard/pages/app-dashboard/app-dashboard.component';
import { IsAdmissionGuard } from './auth/guards/not-autheticated.guard';
import PatientAppointmentComponent from './appointments/pages/patient-appointment/patient-appointment/patient-appointment.component';

export const routes: Routes = [
  {
    path: 'auth',
    loadChildren: () => import('./auth/auth.routes'),
  },
  {
    path: 'appointments/patient',
    component: PatientAppointmentComponent,
  },
  {
    path: '',
    component: AppDashboardComponent,
    canActivate: [IsAdmissionGuard],
    children: [
      {
        path: 'admin',
        loadChildren: () => import('./admin/admin.routes'),
      },
      {
        path: 'doctors/detail',
        loadChildren: () => import('./doctors/doctors.route'),
      },
      {
        path: 'patients',
        loadChildren: () => import('./patients/patients.routes'),
      },
      {
        path: 'interments',
        loadChildren: () => import('./interment/interment.route'),
      },
      {
        path: 'appointments',
        loadChildren: () => import('./appointments/appointments.routes'),
      },
      {
        path: 'insights',
        loadChildren: () => import('./insights/insights.routes'),
      },
      {
        path: '',
        loadComponent: () => import('./dashboard/pages/home/home.component'),
        pathMatch: 'full',
        data: { title: 'Inicio', headerMode: 'top' },
      },
      {
        path: '**',
        redirectTo: 'patients',
      }
    ]
  }
];
