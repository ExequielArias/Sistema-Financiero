import { Routes } from '@angular/router';
import { AuthGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadComponent: () => import('./auth/login/login').then(m => m.Login)
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./dashboard/dashboard').then(m => m.Dashboard),
    canActivate: [AuthGuard]
  },
  {
    path: 'ingresos',
    loadComponent: () => import('./ingresos/ingresos').then(m => m.Ingresos),
    canActivate: [AuthGuard]
  },
  {
    path: 'gastos',
    loadComponent: () => import('./gastos/gastos').then(m => m.Gastos),
    canActivate: [AuthGuard]
  },
  {
    path: 'categorias',
    loadComponent: () => import('./categorias/categorias').then(m => m.Categorias),
    canActivate: [AuthGuard]
  },
  {
    path: 'ajustes',
    loadComponent: () => import('./ajustes/ajustes').then(m => m.Ajustes),
    canActivate: [AuthGuard]
  }
];
