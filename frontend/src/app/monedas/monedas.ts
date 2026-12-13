
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MonedaService } from '../services/moneda';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-monedas',
  imports: [CommonModule, FormsModule,RouterLink],
  templateUrl: './monedas.html',
  styleUrl: './monedas.css'
})
export class Monedas {

  id_vehiculo: number | null = null;
  destino = 'USD';

  resultado: any = null;
  mensaje = '';
  cargando = false;

  constructor(private monedaService: MonedaService) {}

  convertirPrecio() {

    if (!this.id_vehiculo || this.id_vehiculo <= 0) {
      this.mensaje = 'Debe ingresar un ID de vehículo válido';
      this.resultado = null;
      return;
    }

    this.cargando = true;
    this.mensaje = '';
    this.resultado = null;

    this.monedaService.convertirPrecio(
      this.id_vehiculo,
      this.destino
    ).subscribe({

      next: (respuesta) => {
        this.resultado = respuesta.data;
        this.mensaje = respuesta.message;
        this.cargando = false;
      },

      error: (error) => {
        this.mensaje = error.error?.message ||
          'Error al convertir el precio';
        this.cargando = false;
      }

    });
  }
}
