import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Textos } from '../models/textos';
import { TextosResponse } from '../models/textos-response';
import { EjemplarDigital } from '../models/ejemplar-digital';

@Injectable({
  providedIn: 'root'
})
export class TextosService {

  private url = 'http://localhost:8081/textos';

  constructor(
    private http: HttpClient
  ) { }

  // LISTAR
  listarTextos(): Observable<TextosResponse[]> {
    return this.http.get<TextosResponse[]>(
      `${this.url}/dto`
    );
  }

  // BUSCAR POR CODIGO
  buscarTexto(codt: number): Observable<TextosResponse> {
    return this.http.get<TextosResponse>(
      `${this.url}/dto/${codt}`
    );
  }

  // LISTAR EJEMPLARES DIGITALES (B-20)
  listarEjemplaresDigitales(): Observable<EjemplarDigital[]> {
    return this.http.get<EjemplarDigital[]>(
      `${this.url}/digitales`
    );
  }

  // OBTENER DOCUMENTO DIGITAL COMO BLOB (B-20.1)
  obtenerDocumentoBlob(nombreArchivo: string): Observable<Blob> {
    return this.http.get(
      `${this.url}/documento/${encodeURIComponent(nombreArchivo)}`,
      { responseType: 'blob' }
    );
  }

  // CREAR TEXTO COMPLETO
  crearTextoCompleto(formData: FormData): Observable<Textos> {
    return this.http.post<Textos>(
      `${this.url}/completo`,
      formData
    );
  }

  // ACTUALIZAR TEXTO COMPLETO
  actualizarTextoCompleto(codt: number, formData: FormData): Observable<Textos> {
    return this.http.put<Textos>(
      `${this.url}/completo/${codt}`,
      formData
    );
  }

  // CAMBIAR ESTADO
  cambiarEstadoTexto(codt: number, estado: number): Observable<Textos> {
    return this.http.put<Textos>(
      `${this.url}/estado/${codt}/${estado}`,
      {}
    );
  }
}