import { Routes } from '@angular/router';
import { adminGuard, authGuard, guestGuard } from './auth.guard';
import { LoginPage } from './pages/login.page';
import { ShellPage } from './pages/shell.page';
import { CatalogPage } from './pages/catalog.page';
import { ProductDetailPage } from './pages/product-detail.page';
import { AdminPage } from './pages/admin.page';

export const routes: Routes = [
  { path: 'login', component: LoginPage, canActivate: [guestGuard] },
  {
    path: '',
    component: ShellPage,
    canActivate: [authGuard],
    children: [
      { path: '', component: CatalogPage },
      { path: 'productos/:id', component: ProductDetailPage },
      { path: 'admin', component: AdminPage, canActivate: [adminGuard] }
    ]
  },
  { path: '**', redirectTo: '' }
];
