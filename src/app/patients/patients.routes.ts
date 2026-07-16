import { Routes } from "@angular/router";
import PatientDetailComponent from "./pages/patient-detail/patient-detail.component";

const patientsRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/app-patients/app-patients.component'),
    data: { title: 'Pacientes', headerMode: 'top', adminMode: false },
  }, {
    path: 'detail',
    component: PatientDetailComponent,
    data: { title: 'Detalle de paciente', headerMode: 'detail' },
    children: [
      {
        path: ':id',
        loadChildren: () => import('./pages/patient-detail/patient-detail.component'),
        data: { title: 'Detalle de paciente', headerMode: 'detail' },
      },
    ]
  }, {
    path: "**",
    redirectTo: '',
  }
]

export default patientsRoutes;
