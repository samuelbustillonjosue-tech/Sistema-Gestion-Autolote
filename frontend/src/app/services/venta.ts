
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class VentaService {

  private apiUrl = 'http://localhost:3000/api/ventas';

  constructor(private http: HttpClient) {}

  // Obtener token JWT
  obtenerHeaders() {
    const token = localStorage.getItem('token');

    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }

  // GET - Consultar ventas
  obtenerVentas() {
    return this.http.get<any>(this.apiUrl, {
      headers: this.obtenerHeaders()
    });
  }

  // POST - Registrar nueva venta
  registrarVenta(venta: any) {
    return this.http.post<any>(this.apiUrl, venta, {
      headers: this.obtenerHeaders()
    });
  }

}
