import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Editoriales } from '../models/editoriales';

@Injectable({
  providedIn: 'root'
})
export class EditorialesService {

  private url = 'http://localhost:8081/editoriales';

  constructor(
    private http: HttpClient
  ) { }

  // LISTAR
  listarEditoriales(): Observable<Editoriales[]> {
    return this.http.get<Editoriales[]>(
      this.url
    );
  }

  // BUSCAR POR CODE
  buscarEditorial(
    code: number
  ): Observable<Editoriales> {

    return this.http.get<Editoriales>(
      `${this.url}/${code}`
    );
  }

  // CREAR
  crearEditorial(
    editorial: Editoriales
  ): Observable<Editoriales> {

    return this.http.post<Editoriales>(
      this.url,
      editorial
    );
  }

  // ACTUALIZAR
  actualizarEditorial(
    code: number,
    editorial: Editoriales
  ): Observable<Editoriales> {

    return this.http.put<Editoriales>(
      `${this.url}/${code}`,
      editorial
    );
  }
}