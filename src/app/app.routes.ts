import { Routes } from '@angular/router';
import { Login } from './auth/login/login';
import { Dashboard } from './dashboard/dashboard';
import { Ingresos } from './ingresos/ingresos';
import { Gastos } from './gastos/gastos';
import { Categorias } from './categorias/categorias';
import { Ajustes } from './ajustes/ajustes';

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
    component: Dashboard
  },
  {
    path: 'ingresos',
    component: Ingresos
  },
  {
    path: 'gastos',
    component: Gastos
  },
  {
    path: 'categorias',
    component: Categorias
  },
  {
    path: 'ajustes',
    component: Ajustes
  }

];