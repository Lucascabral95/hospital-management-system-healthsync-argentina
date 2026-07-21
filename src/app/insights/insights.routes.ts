import { Routes } from '@angular/router';

const insightsRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/insights-page/insights-page.component'),
    data: { title: 'Inteligencia', headerMode: 'top' },
  },
];

export default insightsRoutes;
