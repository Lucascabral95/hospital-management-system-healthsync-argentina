import { Routes } from "@angular/router";
import DoctorDetailComponentComponent from "./pages/doctor-detail-component/doctor-detail-component.component";

const DoctorRoutes: Routes = [
  {
    path: '',
    component: DoctorDetailComponentComponent,
    data: { title: 'Mi perfil', headerMode: 'top' },
    children: [
      {
        path: ':id',
        loadChildren: () => import('./pages/doctor-detail-component/doctor-detail-component.component'),
        data: { title: 'Detalle de doctor', headerMode: 'detail' },
      },
    ]
  }
]

export default DoctorRoutes;
