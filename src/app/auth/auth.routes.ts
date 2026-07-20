import { Routes } from "@angular/router";
import { authGuard } from "./guards/not-autheticated-auth.guard";
import { adminGuard } from "./guards/admin.guard";

const authRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/app-login/app-login.component'),
    canActivate: [authGuard],
  }, {
    path: 'register',
    loadComponent: () => import('./pages/app-register/app-register.component'),
    canActivate: [adminGuard],
  }, {
    path: "**",
    redirectTo: '',
  }
]

export default authRoutes;
