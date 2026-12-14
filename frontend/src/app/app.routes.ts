import { Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { RegistroComponent } from './registro/registro.component';
import { VehiculosComponent } from './vehiculos/vehiculos.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'registro', component: RegistroComponent },
  { path: 'vehiculos', component: VehiculosComponent },
  { path: '', redirectTo: 'login', pathMatch: 'full' }
];