import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Vehiculo {
    id?: number;
    Marca: string;
    Modelo: string;
    Anio: number | null;
    Precio: number | null;
    Disponibilidad: string;
    imagen_URL: string;
}

export interface FiltrosVehiculo {
    marca: string;
    modelo: string;
    precioMin: number | null;
    precioMax: number | null;
    disponibilidad: string;
}

@Injectable({
    providedIn: 'root'
})
export class VehiculoService {

    private apiUrl = 'http://localhost:3000/api/vehiculos';

    constructor(private http: HttpClient) {}

    // Envia el token guardado en el login
    private getHeaders(): HttpHeaders {
        const token = localStorage.getItem('token') || '';
        return new HttpHeaders({ Authorization: `Bearer ${token}` });
    }

    listar(filtros?: FiltrosVehiculo): Observable<any> {
        let params = new HttpParams();
        if (filtros) {
            if (filtros.marca) params = params.set('marca', filtros.marca);
            if (filtros.modelo) params = params.set('modelo', filtros.modelo);
            if (filtros.precioMin != null) params = params.set('precioMin', filtros.precioMin);
            if (filtros.precioMax != null) params = params.set('precioMax', filtros.precioMax);
            if (filtros.disponibilidad) params = params.set('disponibilidad', filtros.disponibilidad);
        }
        return this.http.get(this.apiUrl, { headers: this.getHeaders(), params });
    }

    obtener(id: number): Observable<any> {
        return this.http.get(`${this.apiUrl}/${id}`, { headers: this.getHeaders() });
    }

    crear(vehiculo: Vehiculo): Observable<any> {
        return this.http.post(this.apiUrl, vehiculo, { headers: this.getHeaders() });
    }

    actualizar(id: number, vehiculo: Vehiculo): Observable<any> {
        return this.http.put(`${this.apiUrl}/${id}`, vehiculo, { headers: this.getHeaders() });
    }

    eliminar(id: number): Observable<any> {
        return this.http.delete(`${this.apiUrl}/${id}`, { headers: this.getHeaders() });
    }
}
