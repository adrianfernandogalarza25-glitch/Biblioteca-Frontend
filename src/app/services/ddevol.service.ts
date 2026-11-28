import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { DdevolResponse } from '../models/ddevol-response';

@Injectable({
  providedIn: 'root'
})
export class DdevolService {

  private url = 'http://localhost:8081/ddevol';

  constructor(private http: HttpClient) {}

  // LISTAR TODOS DTO
  listarDdevolucionesDto(): Observable<DdevolResponse[]> {
    return this.http.get<DdevolResponse[]>(`${this.url}/dto`);
  }

  // LISTAR DTO POR CODD
  listarDdevolucionesPorCodd(codd: number): Observable<DdevolResponse[]> {
    return this.http.get<DdevolResponse[]>(`${this.url}/dto/${codd}`);
  }
}