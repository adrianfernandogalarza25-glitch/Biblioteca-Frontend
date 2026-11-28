import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { CrearDevolucion } from '../models/crear-devolucion';
import { MdevolResponse } from '../models/mdevol-response';

@Injectable({
  providedIn: 'root'
})
export class MdevolService {

  private url = 'http://localhost:8081/mdevol';

  constructor(private http: HttpClient) {}

  // LISTAR DEVOLUCIONES DTO
  listarDevolucionesDto(): Observable<MdevolResponse[]> {
    return this.http.get<MdevolResponse[]>(`${this.url}/dto`);
  }

  // REGISTRAR DEVOLUCION
  registrarDevolucion(devolucion: CrearDevolucion): Observable<MdevolResponse> {
    return this.http.post<MdevolResponse>(this.url, devolucion);
  }

  // ANULAR DEVOLUCION
  anularDevolucion(codd: number): Observable<MdevolResponse> {
    return this.http.put<MdevolResponse>(`${this.url}/anular/${codd}`, {});
  }
}