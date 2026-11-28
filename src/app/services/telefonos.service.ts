import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Telefonos } from '../models/telefonos';

@Injectable({
  providedIn: 'root'
})
export class TelefonosService {

  private apiUrl =
    'http://localhost:8081/telefonos';

  constructor(
    private http: HttpClient
  ) {}


  listarPorPersona(
    codper: number
  ): Observable<Telefonos[]> {

    return this.http.get<Telefonos[]>(
      `${this.apiUrl}/persona/${codper}`
    );

  }


  crearTelefono(
    telefono: Telefonos
  ): Observable<Telefonos> {

    return this.http.post<Telefonos>(
      this.apiUrl,
      telefono
    );

  }


  eliminarTelefono(
    codper: number,
    numero: number
  ): Observable<void> {

    return this.http.delete<void>(
      `${this.apiUrl}/${codper}/${numero}`
    );

  }

}