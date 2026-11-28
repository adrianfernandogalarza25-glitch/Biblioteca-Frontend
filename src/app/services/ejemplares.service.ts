import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Ejemplares } from '../models/ejemplares';
import { CrearEjemplar } from '../models/crearEjemplar';
import { ActualizarEjemplar } from '../models/actualizarEjemplar';

@Injectable({
  providedIn: 'root'
})
export class EjemplaresService {

  private url = 'http://localhost:8081/ejemplares';

  constructor(
    private http: HttpClient
  ) {}

  // LISTAR TODOS
  listarEjemplares(): Observable<Ejemplares[]> {
    return this.http.get<Ejemplares[]>(
      this.url
    );
  }

  // LISTAR EJEMPLARES DE UN TEXTO
  listarEjemplaresPorTexto(codt: number): Observable<Ejemplares[]> {

    return this.http.get<Ejemplares[]>(
      `${this.url}/texto/${codt}`
    );
  }

  // BUSCAR POR CODINV
  buscarEjemplar(codinv: number): Observable<Ejemplares> {

    return this.http.get<Ejemplares>(
      `${this.url}/${codinv}`
    );
  }

  // CREAR
  crearEjemplar(ejemplar: CrearEjemplar): Observable<Ejemplares> {

    return this.http.post<Ejemplares>(
      this.url,
      ejemplar
    );
  }

  // ACTUALIZAR
  actualizarEjemplar(codinvActual: number,ejemplar: ActualizarEjemplar): Observable<Ejemplares> {

    return this.http.put<Ejemplares>(
      `${this.url}/${codinvActual}`,
      ejemplar
    );
  }
}