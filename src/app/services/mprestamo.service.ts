import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { MprestamoResponse } from '../models/mprestamo-response';
import { CrearPrestamo } from '../models/crear-prestamo';

@Injectable({
  providedIn: 'root'
})
export class MprestamoService {

  private url = 'http://localhost:8081/mprestamos';

  constructor(private http: HttpClient) {}

  // LISTAR DTO
  listarMprestamosDto(): Observable<MprestamoResponse[]> {
    return this.http.get<MprestamoResponse[]>(`${this.url}/dto`);
  }

  // BUSCAR DTO
  buscarMprestamoDto(codp: number): Observable<MprestamoResponse> {
    return this.http.get<MprestamoResponse>(`${this.url}/dto/${codp}`);
  }

  // CREAR PRESTAMO COMPLETO
  crearPrestamoCompleto(dto: CrearPrestamo): Observable<any> {
    return this.http.post<any>(`${this.url}/completo`, dto);
  }

  // DAR DE BAJA PRESTAMO
  darBajaPrestamo(codp: number): Observable<any> {
    return this.http.put<any>(`${this.url}/baja/${codp}`, {});
  }
}