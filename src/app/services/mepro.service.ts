import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Procesos } from '../models/procesos';

@Injectable({
  providedIn: 'root'
})
export class MeproService {

  private url = 'http://localhost:8081/mepro';

  constructor(
    private http: HttpClient
  ) {}

  // LISTAR PROCESOS ASIGNADOS A UN MENU
  listarProcesosPorMenu(codm: number): Observable<Procesos[]> {
    return this.http.get<Procesos[]>(`${this.url}/menu/${codm}`);
  }

  // ASIGNAR PROCESO A MENU
  asignarProceso(codm: number, codp: number): Observable<void> {
    return this.http.post<void>(`${this.url}/${codm}/${codp}`, {});
  }

  // QUITAR PROCESO DE MENU
  quitarProceso(codm: number, codp: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${codm}/${codp}`);
  }
}