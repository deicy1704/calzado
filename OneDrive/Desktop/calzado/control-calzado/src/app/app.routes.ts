import { Routes } from '@angular/router';
import { authGuard } from './guards/auth-guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'home',
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
    canActivate: [authGuard],
  },
  {
    path: 'product',
    loadComponent: () => import('./product/product.page').then((m) => m.ProductPage),
    canActivate: [authGuard],
  },
  {
    path: 'sale',
    loadComponent: () => import('./sale/sale.page').then((m) => m.SalePage),
    canActivate: [authGuard],
  },
  {
    path: 'reports',
    loadComponent: () => import('./reports/reports.page').then((m) => m.ReportsPage),
    canActivate: [authGuard],
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
];
