import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject } from 'rxjs';

import { Menus } from '../models/menus';

@Injectable({
  providedIn: 'root'
})
export class MenusService {

  private url = 'http://localhost:8081/menus';

  private menusCambiadosSource = new Subject<void>();
  menusCambiados$ = this.menusCambiadosSource.asObservable();

  constructor(
    private http: HttpClient
  ) {}

  notificarCambioMenus(): void {
    this.menusCambiadosSource.next();
  }

  // LISTAR MENUS
  listarMenus(): Observable<Menus[]> {
    return this.http.get<Menus[]>(this.url);
  }

  // CREAR MENU
  crearMenu(menu: Menus): Observable<Menus> {
    return this.http.post<Menus>(this.url, menu);
  }

  // ACTUALIZAR MENU (NOMBRE Y/O ESTADO)
  actualizarMenu(codm: number, menu: Menus): Observable<Menus> {
    return this.http.put<Menus>(`${this.url}/${codm}`, menu);
  }
}