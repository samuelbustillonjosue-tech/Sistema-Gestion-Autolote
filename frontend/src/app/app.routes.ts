import { Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { RegistroComponent } from './registro/registro.component';
import { Ventas } from './ventas/ventas';
import { Monedas } from './monedas/monedas';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'registro', component: RegistroComponent },
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'ventas', component: Ventas },
  { path: 'monedas', component: Monedas },
];