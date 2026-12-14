import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';
import { VehiculoService, Vehiculo, FiltrosVehiculo } from '../services/vehiculo.service';

@Component({
  imports: [FormsModule, CurrencyPipe],
  selector: 'app-vehiculos',
  styleUrls: ['./vehiculos.component.css'],
  templateUrl: './vehiculos.component.html'
})
export class VehiculosComponent implements OnInit {
  vehiculos: Vehiculo[] = [];
  disponibilidades = ['Disponible', 'Reservado', 'Vendido'];

  filtros: FiltrosVehiculo = this.filtrosVacios();
  vehiculo: Vehiculo = this.vehiculoVacio();

  editandoId: number | null = null;
  mostrarFormulario = false;
  mensaje = '';
  esError = false;

  constructor(private vehiculoService: VehiculoService, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.cargarVehiculos();
  }

  filtrosVacios(): FiltrosVehiculo {
    return { marca: '', modelo: '', precioMin: null, precioMax: null, disponibilidad: '' };
  }

  vehiculoVacio(): Vehiculo {
    return { Marca: '', Modelo: '', Anio: null, Precio: null, Disponibilidad: 'Disponible', imagen_URL: '' };
  }

  // READ: listar con filtros
  cargarVehiculos() {
    this.vehiculoService.listar(this.filtros).subscribe({
      next: (respuesta) => {
        this.vehiculos = respuesta.data;
        this.cdr.detectChanges();
      },
      error: (error) => this.mostrarError(error)
    });
  }

  limpiarFiltros() {
    this.filtros = this.filtrosVacios();
    this.cargarVehiculos();
  }

  nuevo() {
    this.vehiculo = this.vehiculoVacio();
    this.editandoId = null;
    this.mostrarFormulario = true;
    this.mensaje = '';
  }

  editar(v: Vehiculo) {
    this.vehiculo = { ...v, imagen_URL: v.imagen_URL || '' };
    this.editandoId = v.id ?? null;
    this.mostrarFormulario = true;
    this.mensaje = '';
  }

  cancelar() {
    this.mostrarFormulario = false;
    this.editandoId = null;
  }

  // CREATE y UPDATE
  guardar() {
    const peticion = this.editandoId
      ? this.vehiculoService.actualizar(this.editandoId, this.vehiculo)
      : this.vehiculoService.crear(this.vehiculo);

    peticion.subscribe({
      next: (respuesta) => {
        this.mostrarMensaje(respuesta.message);
        this.mostrarFormulario = false;
        this.editandoId = null;
        this.cargarVehiculos();
      },
      error: (error) => this.mostrarError(error)
    });
  }

  // DELETE
  eliminar(v: Vehiculo) {
    if (!v.id || !confirm(`¿Eliminar ${v.Marca} ${v.Modelo}?`)) return;

    this.vehiculoService.eliminar(v.id).subscribe({
      next: (respuesta) => {
        this.mostrarMensaje(respuesta.message);
        this.cargarVehiculos();
      },
      error: (error) => this.mostrarError(error)
    });
  }

  // Si la imagen no carga, se muestra el texto "Sin imagen"
  imagenError(v: Vehiculo) {
    v.imagen_URL = '';
  }

  private mostrarMensaje(texto: string) {
    this.mensaje = texto;
    this.esError = false;
    this.cdr.detectChanges();
  }

  private mostrarError(error: any) {
    this.mensaje = 'Error ' + error.status + ': ' + (error.error?.message || error.message);
    this.esError = true;
    this.cdr.detectChanges();
  }
}
