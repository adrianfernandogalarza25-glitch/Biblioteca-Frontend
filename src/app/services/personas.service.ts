import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Personas } from '../models/personas';

@Injectable({
  providedIn: 'root'
})
export class PersonasService {

  private apiUrl = 'http://localhost:8081/personas';

  constructor(private http: HttpClient) { }

  listarPersonas(): Observable<Personas[]> {
    return this.http.get<Personas[]>(this.apiUrl);
  }

  listarEstudiantes(): Observable<Personas[]> {
    return this.http.get<Personas[]>(`${this.apiUrl}/estudiantes`);
  }
  crearPersona(persona: Personas): Observable<Personas> {
    return this.http.post<Personas>(
      this.apiUrl,
      persona
    );
  }
  actualizarPersona(persona: Personas): Observable<Personas> {
    return this.http.put<Personas>(
      this.apiUrl,
      persona
    );
  }
  // SUBIR FOTO
  subirFoto(
    codper: number,
    foto: File
  ): Observable<Personas> {

    const formData = new FormData();

    formData.append(
      'foto',
      foto
    );

    return this.http.put<Personas>(
      `${this.apiUrl}/${codper}/foto`,
      formData
    );
  }
  // OBTENER FOTO PROTEGIDA COMO BLOB
  obtenerFotoBlob(nombreArchivo: string): Observable<Blob> {
    return this.http.get(
      `http://localhost:8081/uploads/personas/${encodeURIComponent(nombreArchivo)}?t=${Date.now()}`,
      { responseType: 'blob' }
    );
  }

}