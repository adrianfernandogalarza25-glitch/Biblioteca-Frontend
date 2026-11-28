import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Autores } from '../models/autores';

@Injectable({
  providedIn: 'root'
})
export class AutoresService {

  private url = 'http://localhost:8081/autores';

  constructor(
    private http: HttpClient
  ) {}

  // LISTAR
  listarAutores(): Observable<Autores[]> {
    return this.http.get<Autores[]>(
      this.url
    );
  }

  // BUSCAR POR CODA
  buscarAutor(
    coda: number
  ): Observable<Autores> {

    return this.http.get<Autores>(
      `${this.url}/${coda}`
    );
  }

  // CREAR
  crearAutor(
    autor: Autores
  ): Observable<Autores> {

    return this.http.post<Autores>(
      this.url,
      autor
    );
  }

  // ACTUALIZAR
  actualizarAutor(
    coda: number,
    autor: Autores
  ): Observable<Autores> {

    return this.http.put<Autores>(
      `${this.url}/${coda}`,
      autor
    );
  }
}