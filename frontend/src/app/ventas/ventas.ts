
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { VentaService } from '../services/venta';
import { RouterLink } from '@angular/router';
@Component({
  selector: 'app-ventas',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './ventas.html',
  styleUrl: './ventas.css'
})
export class Ventas implements OnInit {

  ventas: any[] = [];
  mensaje = '';

  // Datos del formulario
  Fecha_Venta = '';
  id_vehiculo: number | null = null;
  id_cliente: number | null = null;

  guardando = false;

  constructor(private ventaService: VentaService) {}

  ngOnInit() {
    this.obtenerVentas();
  }

  // GET - Consultar ventas
  obtenerVentas() {

    this.ventaService.obtenerVentas().subscribe({

      next: (respuesta) => {
        this.ventas = respuesta.data;
      },

      error: (error) => {
        console.log(error);
        this.mensaje = 'Error al consultar las ventas';
      }

    });
  }

  // POST - Registrar una nueva venta
  registrarVenta() {

    if (!this.Fecha_Venta ||
        !this.id_vehiculo ||
        !this.id_cliente) {

      this.mensaje = 'Todos los campos son obligatorios';
      return;
    }

    const nuevaVenta = {
      Fecha_Venta: this.Fecha_Venta,
      id_vehiculo: this.id_vehiculo,
      id_cliente: this.id_cliente
    };

    this.guardando = true;
    this.mensaje = '';

    this.ventaService.registrarVenta(nuevaVenta).subscribe({

      next: (respuesta) => {

        this.guardando = false;
        this.mensaje = respuesta.message;

        // Limpiar el formulario
        this.Fecha_Venta = '';
        this.id_vehiculo = null;
        this.id_cliente = null;

        // Actualizar la tabla
        this.obtenerVentas();
      },

      error: (error) => {

        this.guardando = false;

        this.mensaje = error.error?.message ||
          'Error al registrar la venta';

      }

    });
  }
}
