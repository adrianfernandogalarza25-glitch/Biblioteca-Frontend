import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UsuarioPersona } from '../models/usuario-persona';

@Injectable({
  providedIn: 'root'
})
export class UsuariosService {

  private apiUrl = 'http://localhost:8081/usuarios';

  constructor(private http: HttpClient) { }

  buscarPorPersona(codper: number): Observable<UsuarioPersona> {
    return this.http.get<UsuarioPersona>(
      `${this.apiUrl}/persona/${codper}`
    );
  }
  crearUsuario(usuario: any): Observable<any> {
    return this.http.post<any>(
      this.apiUrl,
      usuario
    );
  }

  modificarPassword(login: string, passwd: string): Observable<any> {
    return this.http.put<any>(
      `${this.apiUrl}/${login}/password`,
      { passwd: passwd }
    );
  }
  // LISTAR USUARIOS
  listarUsuarios(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

}