import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { DprestamoResponse } from '../models/dprestamo-response';

@Injectable({
  providedIn: 'root'
})
export class DprestamoService {

  private url = 'http://localhost:8081/dprestamos';

  constructor(private http: HttpClient) {}

  // LISTAR TODOS DTO
  listarDprestamosDto(): Observable<DprestamoResponse[]> {
    return this.http.get<DprestamoResponse[]>(`${this.url}/dto`);
  }

  // LISTAR DTO POR CODP
  listarDprestamosPorCodp(codp: number): Observable<DprestamoResponse[]> {
    return this.http.get<DprestamoResponse[]>(`${this.url}/dto/${codp}`);
  }
}