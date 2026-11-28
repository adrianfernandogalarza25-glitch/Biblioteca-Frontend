import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Roles } from '../models/roles';

@Injectable({
  providedIn: 'root'
})
export class RolUsuService {

  private baseUrl = 'http://localhost:8081/rolusu';

  constructor(private http: HttpClient) {}

  // LISTAR ROLES ASIGNADOS A UN USUARIO
  listarRolesPorUsuario(login: string): Observable<Roles[]> {
    return this.http.get<Roles[]>(
      `${this.baseUrl}/usuario/${encodeURIComponent(login)}`
    );
  }

  // ASIGNAR ROL A USUARIO
  asignarRol(login: string, codr: number): Observable<void> {
    return this.http.post<void>(
      `${this.baseUrl}/${encodeURIComponent(login)}/${codr}`,
      {}
    );
  }

  // QUITAR ROL DE USUARIO
  quitarRol(login: string, codr: number): Observable<void> {
    return this.http.delete<void>(
      `${this.baseUrl}/${encodeURIComponent(login)}/${codr}`
    );
  }
}