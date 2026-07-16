import { Routes } from "@angular/router";
import IntermentAppComponent from "./pages/interment-app/interment-app.component";
import IntermentDetailComponent from "./pages/interment-detail/interment-detail.component";

const intermentRoutes: Routes = [
  {
    path: '',
    component: IntermentAppComponent,
    data: { title: 'Internaciones', headerMode: 'top' },
  }, {
    path: 'detail',
    component: IntermentDetailComponent,
    data: { title: 'Detalle de internación', headerMode: 'detail' },
    children: [
      {
        path: ':id',
        loadChildren: () => import('./pages/interment-detail/interment-detail.component'),
        data: { title: 'Detalle de internación', headerMode: 'detail' },
      },
    ]
  }, {
    path: "**",
    redirectTo: ''
  }
]

export default intermentRoutes;
