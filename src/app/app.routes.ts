import { Routes } from '@angular/router';
import { Login } from './auth/login/login';
import { Dashboard } from './dashboard/dashboard';
import { Ingresos } from './ingresos/ingresos';
import { Gastos } from './gastos/gastos';
import { Categorias } from './categorias/categorias';
import { Ajustes } from './ajustes/ajustes';
import { AuthGuard } from './guards/auth.guard';

export const routes: Routes = [

  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },

  {
    path: 'login',
    component: Login
  },

  {
    path: 'dashboard',
    component: Dashboard,
    canActivate: [AuthGuard]
  },
  {
    path: 'ingresos',
    component: Ingresos,
    canActivate: [AuthGuard]
  },
  {
    path: 'gastos',
    component: Gastos,
    canActivate: [AuthGuard]
  },
  {
    path: 'categorias',
    component: Categorias,
    canActivate: [AuthGuard]
  },
  {
    path: 'ajustes',
    component: Ajustes,
    canActivate: [AuthGuard]
  }

];