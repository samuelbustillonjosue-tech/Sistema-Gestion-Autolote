import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  imports: [FormsModule],
  selector: 'app-registro',
  styleUrl: './registro.component.css',
  templateUrl: './registro.component.html',
})
export class RegistroComponent {
  Nombre = '';
  Apellido ='';
  Correo = '';
  Contrasena = ''; 
  Rol = 'usuario';
  Mensaje = '';

  constructor(private http: HttpClient) {}

  registrar() {
    const usuario = {
      Nombre: this.Nombre,
      Apellido: this.Apellido,
      Correo: this.Correo,
      Contrasena: this.Contrasena,
      Rol: this.Rol
    };

    this.http.post('http://localhost:3000/api/usuarios', usuario).subscribe({
      next: (respuesta: any) => {
        this.Mensaje = respuesta.message;
      },
      error: (error) => {
        this.Mensaje = error.error.message;
      }
      });
    }
}