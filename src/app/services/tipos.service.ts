import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Tipos } from '../models/tipos';

@Injectable({
  providedIn: 'root'
})
export class TiposService {

  private url = 'http://localhost:8081/tipos';

  constructor(
    private http: HttpClient
  ) { }

  // LISTAR
  listarTipos(): Observable<Tipos[]> {
    return this.http.get<Tipos[]>(
      this.url
    );
  }

  // BUSCAR POR CODTIPO
  buscarTipo(
    codtipo: number
  ): Observable<Tipos> {

    return this.http.get<Tipos>(
      `${this.url}/${codtipo}`
    );
  }

  // CREAR
  crearTipo(
    tipo: Tipos
  ): Observable<Tipos> {

    return this.http.post<Tipos>(
      this.url,
      tipo
    );
  }

  // ACTUALIZAR
  actualizarTipo(
    codtipo: number,
    tipo: Tipos
  ): Observable<Tipos> {

    return this.http.put<Tipos>(
      `${this.url}/${codtipo}`,
      tipo
    );
  }
}