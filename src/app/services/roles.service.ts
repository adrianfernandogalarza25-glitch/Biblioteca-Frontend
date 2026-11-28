import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject } from 'rxjs';

import { Roles } from '../models/roles';

@Injectable({
  providedIn: 'root'
})
export class RolesService {

  private url = 'http://localhost:8081/roles';

  private rolesCambiadosSource = new Subject<void>();
rolesCambiados$ = this.rolesCambiadosSource.asObservable();


  constructor(
    private http: HttpClient
  ) {}

  notificarCambioRoles(): void {
  this.rolesCambiadosSource.next();
}

  // LISTAR ROLES
  listarRoles(): Observable<Roles[]> {
    return this.http.get<Roles[]>(
      this.url
    );
  }

  // CREAR ROL
  crearRol(rol: Roles): Observable<Roles> {
    return this.http.post<Roles>(
      this.url,
      rol
    );
  }

  // ACTUALIZAR ROL (NOMBRE Y/O ESTADO)
  actualizarRol(codr: number, rol: Roles): Observable<Roles> {
    return this.http.put<Roles>(
      `${this.url}/${codr}`,
      rol
    );
  }



}