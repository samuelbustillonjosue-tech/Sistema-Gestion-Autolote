import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Cliente, ClientesService, HistorialCliente } from '../services/clientes.service';

@Component({
  imports: [FormsModule],
  selector: 'app-clientes',
  styleUrl: './clientes.component.css',
  templateUrl: './clientes.component.html'
})
export class ClientesComponent implements OnInit {
  clientes: Cliente[] = [];
  clienteForm = { Nombre: '', Apellido: '', Correo: '', Telefono: '', Direccion: '' };
  editingId: number | null = null;
  historial: HistorialCliente | null = null;
  clienteHistorialId: number | null = null;
  idClienteConsulta: number | null = null;
  idVehiculoConsulta = 0;
  mensajeConsulta = '';
  fechaConsulta = '';
  idClientePrueba: number | null = null;
  idVehiculoPrueba = 0;
  fechaPrueba = '';
  mensaje = '';
  error = '';
  cargando = false;

  constructor(
    private readonly clientesService: ClientesService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.cargarClientes();
  }

  cargarClientes(): void {
    this.cargando = true;
    this.error = '';
    this.clientesService.obtenerClientes().subscribe({
      next: (respuesta) => {
        this.clientes = respuesta.data;
        this.cargando = false;
      },
      error: (error: HttpErrorResponse) => {
        this.error = this.mensajeError(error, 'No se pudieron cargar los clientes.');
        this.cargando = false;
      }
    });
  }

  guardarCliente(): void {
    this.error = '';
    this.mensaje = '';
    const cliente = {
      ...this.clienteForm,
      Telefono: this.clienteForm.Telefono.trim() || null,
      Direccion: this.clienteForm.Direccion.trim() || null
    };
    const solicitud = this.editingId === null
      ? this.clientesService.crearCliente(cliente)
      : this.clientesService.actualizarCliente(this.editingId, cliente);

    solicitud.subscribe({
      next: (respuesta) => {
        this.mensaje = respuesta.message;
        this.limpiarFormulario();
        this.cargarClientes();
      },
      error: (error: HttpErrorResponse) => {
        this.error = this.mensajeError(error, 'No se pudo guardar el cliente.');
      }
    });
  }

  editarCliente(cliente: Cliente): void {
    this.editingId = cliente.id;
    this.clienteForm = {
      Nombre: cliente.Nombre,
      Apellido: cliente.Apellido,
      Correo: cliente.Correo,
      Telefono: cliente.Telefono || '',
      Direccion: cliente.Direccion || ''
    };
    this.mensaje = '';
    this.error = '';
  }

  cancelarEdicion(): void {
    this.limpiarFormulario();
  }

  eliminarCliente(cliente: Cliente): void {
    if (!confirm(`¿Eliminar a ${cliente.Nombre} ${cliente.Apellido}?`)) {
      return;
    }

    this.error = '';
    this.clientesService.eliminarCliente(cliente.id).subscribe({
      next: (respuesta) => {
        this.mensaje = respuesta.message;
        if (this.clienteHistorialId === cliente.id) {
          this.historial = null;
          this.clienteHistorialId = null;
        }
        this.cargarClientes();
      },
      error: (error: HttpErrorResponse) => {
        this.error = this.mensajeError(error, 'No se pudo eliminar el cliente.');
      }
    });
  }

  verHistorial(cliente: Cliente): void {
    this.error = '';
    this.mensaje = '';
    this.clienteHistorialId = cliente.id;
    this.historial = null;
    this.clientesService.obtenerHistorial(cliente.id).subscribe({
      next: (respuesta) => {
        this.historial = respuesta.data;
      },
      error: (error: HttpErrorResponse) => {
        this.clienteHistorialId = null;
        this.error = this.mensajeError(error, 'No se pudo cargar el historial.');
      }
    });
  }

  registrarConsulta(): void {
    this.error = '';
    this.mensaje = '';
    const consulta = {
      id_cliente: Number(this.idClienteConsulta ?? 0),
      id_vehiculo: Number(this.idVehiculoConsulta),
      Mensaje: this.mensajeConsulta.trim(),
      ...(this.fechaConsulta ? { fecha_Consulta: this.fechaConsulta } : {})
    };
    this.clientesService.registrarConsulta(consulta).subscribe({
      next: (respuesta) => {
        this.mensaje = respuesta.message;
        this.mensajeConsulta = '';
        this.fechaConsulta = '';
      },
      error: (error: HttpErrorResponse) => {
        this.error = this.mensajeError(error, 'No se pudo registrar la consulta.');
      }
    });
  }

  registrarPrueba(): void {
    this.error = '';
    this.mensaje = '';
    this.clientesService.registrarPrueba({
      id_cliente: Number(this.idClientePrueba ?? 0),
      id_vehiculo: Number(this.idVehiculoPrueba),
      fecha_prueba: this.fechaPrueba
    }).subscribe({
      next: (respuesta) => {
        this.mensaje = respuesta.message;
        this.fechaPrueba = '';
      },
      error: (error: HttpErrorResponse) => {
        this.error = this.mensajeError(error, 'No se pudo registrar la prueba de manejo.');
      }
    });
  }

  cerrarSesion(): void {
    localStorage.removeItem('token');
    this.router.navigate(['/login']);
  }

  volverAlMenu(): void {
    this.router.navigate(['/menu']);
  }

  private limpiarFormulario(): void {
    this.editingId = null;
    this.clienteForm = { Nombre: '', Apellido: '', Correo: '', Telefono: '', Direccion: '' };
  }

  private mensajeError(error: HttpErrorResponse, fallback: string): string {
    return error.error?.message || fallback;
  }
}
