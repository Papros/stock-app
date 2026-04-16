import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },
  {
    path: 'dashboard',
    loadComponent: () => import('@stock-app/dashboard').then((m) => m.Dashboard),
  },
  {
    path: '**',
    redirectTo: 'dashboard',
  },
];
