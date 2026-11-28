import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Menus } from '../models/menus';

@Injectable({
  providedIn: 'root'
})
export class RolMeService {

  private baseUrl = 'http://localhost:8081/rolme';

  constructor(private http: HttpClient) {}

  // LISTAR MENUS ASIGNADOS A UN ROL
  listarMenusPorRol(codr: number): Observable<Menus[]> {
    return this.http.get<Menus[]>(
      `${this.baseUrl}/rol/${codr}`
    );
  }

  // ASIGNAR MENU A ROL
  asignarMenu(codr: number, codm: number): Observable<void> {
    return this.http.post<void>(
      `${this.baseUrl}/${codr}/${codm}`,
      {}
    );
  }

  // QUITAR MENU DE ROL
  quitarMenu(codr: number, codm: number): Observable<void> {
    return this.http.delete<void>(
      `${this.baseUrl}/${codr}/${codm}`
    );
  }
}