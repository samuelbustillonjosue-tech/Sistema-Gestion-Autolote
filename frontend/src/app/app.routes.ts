import { inject } from '@angular/core';
import { CanActivateFn, Router, Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { RegistroComponent } from './registro/registro.component';
import { ClientesComponent } from './clientes/clientes.component';
import { MenuComponent } from './menu/menu.component';
import { VehiculosComponent } from './vehiculos/vehiculos.component';

const requiereSesion: CanActivateFn = () => {
  if (localStorage.getItem('token')) {
    return true;
  }

  return inject(Router).createUrlTree(['/login']);
};

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'registro', component: RegistroComponent },
  { path: 'menu', component: MenuComponent, canActivate: [requiereSesion] },
  { path: 'clientes', component: ClientesComponent, canActivate: [requiereSesion] },
  { path: 'vehiculos', component: VehiculosComponent, canActivate: [requiereSesion] },
  { path: '', redirectTo: 'login', pathMatch: 'full' }
];