import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface Cliente {
  id: number;
  Nombre: string;
  Apellido: string;
  Correo: string;
  Telefono: string | null;
  Direccion: string | null;
}

export interface Respuesta<T> {
  status: number;
  message: string;
  data: T;
}

export interface HistorialCliente {
  consultas: {
    id: number;
    Mensaje: string;
    fecha_Consulta: string;
    Marca: string;
    Modelo: string;
    Anio: number;
  }[];
  pruebasManejo: {
    id: number;
    fecha_solicitud: string;
    fecha_prueba: string;
    estado: string;
    Marca: string;
    Modelo: string;
    Anio: number;
  }[];
}

@Injectable({ providedIn: 'root' })
export class ClientesService {
  private readonly apiUrl = 'http://localhost:3000/api';

  constructor(private readonly http: HttpClient) {}

  obtenerClientes(): Observable<Respuesta<Cliente[]>> {
    return this.http.get<Respuesta<Cliente[]>>(`${this.apiUrl}/clientes`, { headers: this.headers() });
  }

  crearCliente(cliente: Omit<Cliente, 'id'>): Observable<Respuesta<Cliente>> {
    return this.http.post<Respuesta<Cliente>>(`${this.apiUrl}/clientes`, cliente, { headers: this.headers() });
  }

  actualizarCliente(id: number, cliente: Omit<Cliente, 'id'>): Observable<Respuesta<Cliente>> {
    return this.http.put<Respuesta<Cliente>>(`${this.apiUrl}/clientes/${id}`, cliente, { headers: this.headers() });
  }

  eliminarCliente(id: number): Observable<{ status: number; message: string }> {
    return this.http.delete<{ status: number; message: string }>(`${this.apiUrl}/clientes/${id}`, { headers: this.headers() });
  }

  obtenerHistorial(id: number): Observable<Respuesta<HistorialCliente>> {
    return this.http.get<Respuesta<HistorialCliente>>(`${this.apiUrl}/clientes/${id}/historial`, { headers: this.headers() });
  }

  registrarConsulta(consulta: {
    id_cliente: number;
    id_vehiculo: number;
    Mensaje: string;
    fecha_Consulta?: string;
  }): Observable<Respuesta<unknown>> {
    return this.http.post<Respuesta<unknown>>(`${this.apiUrl}/consultas`, consulta, { headers: this.headers() });
  }

  registrarPrueba(prueba: {
    id_cliente: number;
    id_vehiculo: number;
    fecha_prueba: string;
  }): Observable<Respuesta<unknown>> {
    return this.http.post<Respuesta<unknown>>(`${this.apiUrl}/pruebasmanejo`, prueba, { headers: this.headers() });
  }

  private headers(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders(token ? { Authorization: `Bearer ${token}` } : {});
  }
}
