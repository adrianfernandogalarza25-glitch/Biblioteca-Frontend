import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Areas } from '../models/areas';

@Injectable({
  providedIn: 'root'
})
export class AreasService {

  private url = 'http://localhost:8081/areas';

  constructor(
    private http: HttpClient
  ) { }

  // LISTAR
  listarAreas(): Observable<Areas[]> {
    return this.http.get<Areas[]>(
      this.url
    );
  }

  // BUSCAR POR CODA
  buscarArea(
    coda: number
  ): Observable<Areas> {

    return this.http.get<Areas>(
      `${this.url}/${coda}`
    );
  }

  // CREAR
  crearArea(
    area: Areas
  ): Observable<Areas> {

    return this.http.post<Areas>(
      this.url,
      area
    );
  }

  // ACTUALIZAR
  actualizarArea(
    coda: number,
    area: Areas
  ): Observable<Areas> {

    return this.http.put<Areas>(
      `${this.url}/${coda}`,
      area
    );
  }
}