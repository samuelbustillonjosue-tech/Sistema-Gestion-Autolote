
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class MonedaService {

  private apiUrl = 'http://localhost:3000/api/monedas';

  constructor(private http: HttpClient) {}

  // GET - Convertir el precio de un vehículo de MySQL
  convertirPrecio(id: number, destino: string) {

    return this.http.get<any>(
      `${this.apiUrl}/vehiculo/${id}/convertir?destino=${destino}`
    );

  }

}
