

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { VentaService } from '../services/venta';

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

  // Control del formulario
  guardando = false;
  idVentaEditar: number | null = null;

  constructor(private ventaService: VentaService) {}

  ngOnInit() {
    this.obtenerVentas();
  }

  // GET - Consultar todas las ventas
  obtenerVentas() {

    this.ventaService.obtenerVentas().subscribe({

      next: (respuesta) => {
        this.ventas = respuesta.data || [];
      },

      error: () => {
        this.ventas = [];
        this.mensaje = 'Error al consultar las ventas';
      }

    });
  }

  // POST - Registrar una venta
  registrarVenta() {

    // Validar campos obligatorios
    if (!this.Fecha_Venta ||
        this.id_vehiculo == null ||
        this.id_cliente == null) {

      this.mensaje = 'Todos los campos son obligatorios';
      return;
    }

    // Validar que los ID sean enteros positivos
    if (!Number.isInteger(this.id_vehiculo) ||
        this.id_vehiculo <= 0 ||
        !Number.isInteger(this.id_cliente) ||
        this.id_cliente <= 0) {

      this.mensaje = 'Los ID deben ser numeros enteros positivos';
      return;
    }

    // Si estamos editando, ejecutar PUT
    if (this.idVentaEditar !== null) {
      this.actualizarVenta();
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

        this.limpiarFormulario();
        this.obtenerVentas();
      },

      error: (error) => {

        this.guardando = false;
        this.mensaje = error.error?.message ||
          'Error al registrar la venta';
      }

    });
  }

  // Seleccionar una venta para editar
  editarVenta(venta: any) {

    this.idVentaEditar = Number(venta.id);

    // Cargar datos en el formulario
    this.Fecha_Venta = String(venta.Fecha_Venta).split('T')[0];
    this.id_vehiculo = Number(venta.id_vehiculo);
    this.id_cliente = Number(venta.id_cliente);

    this.mensaje = 'Modifique los datos y guarde los cambios';
  }

  // PUT - Actualizar una venta
  actualizarVenta() {

    if (this.idVentaEditar === null) {
      return;
    }

    // Validar campos obligatorios
    if (!this.Fecha_Venta ||
        this.id_vehiculo == null ||
        this.id_cliente == null) {

      this.mensaje = 'Todos los campos son obligatorios';
      return;
    }

    // Validar que los ID sean enteros positivos
    if (!Number.isInteger(this.id_vehiculo) ||
        this.id_vehiculo <= 0 ||
        !Number.isInteger(this.id_cliente) ||
        this.id_cliente <= 0) {

      this.mensaje = 'Los ID deben ser numeros enteros positivos';
      return;
    }

    const ventaActualizada = {
      Fecha_Venta: this.Fecha_Venta,
      id_vehiculo: this.id_vehiculo,
      id_cliente: this.id_cliente
    };

    this.guardando = true;
    this.mensaje = '';

    this.ventaService.actualizarVenta(
      this.idVentaEditar,
      ventaActualizada
    ).subscribe({

      next: (respuesta) => {

        this.guardando = false;
        this.mensaje = respuesta.message;

        this.limpiarFormulario();
        this.obtenerVentas();
      },

      error: (error) => {

        this.guardando = false;
        this.mensaje = error.error?.message ||
          'Error al actualizar la venta';
      }

    });
  }

  // DELETE - Eliminar una venta
  eliminarVenta(id: number) {

    const confirmar = confirm(
      '¿Está seguro de eliminar esta venta?'
    );

    if (!confirmar) {
      return;
    }

    this.guardando = true;
    this.mensaje = '';

    this.ventaService.eliminarVenta(id).subscribe({

      next: (respuesta) => {

        this.guardando = false;
        this.mensaje = respuesta.message;

        this.limpiarFormulario();
        this.obtenerVentas();
      },

      error: (error) => {

        this.guardando = false;
        this.mensaje = error.error?.message ||
          'Error al eliminar la venta';
      }

    });
  }

  // Limpiar el formulario
  limpiarFormulario() {

    this.Fecha_Venta = '';
    this.id_vehiculo = null;
    this.id_cliente = null;
    this.idVentaEditar = null;
  }

  // Cancelar la edición
  cancelarEdicion() {

    this.limpiarFormulario();
    this.mensaje = '';
  }

}
