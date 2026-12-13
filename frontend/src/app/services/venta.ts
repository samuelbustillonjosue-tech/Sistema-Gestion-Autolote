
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

  // POST - Registrar venta
  registrarVenta(venta: any) {
    return this.http.post<any>(this.apiUrl, venta, {
      headers: this.obtenerHeaders()
    });
  }

  // PUT - Actualizar venta
  actualizarVenta(id: number, venta: any) {
    return this.http.put<any>(
      `${this.apiUrl}/${id}`,
      venta,
      { headers: this.obtenerHeaders() }
    );
  }

  // DELETE - Eliminar venta
  eliminarVenta(id: number) {
    return this.http.delete<any>(
      `${this.apiUrl}/${id}`,
      { headers: this.obtenerHeaders() }
    );
  }

}
