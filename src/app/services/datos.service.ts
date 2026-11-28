import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DatosService {

  private apiUrl = 'http://localhost:8081/datos';

  constructor(
    private http: HttpClient
  ) {}

  crearDato(dato: { ci: number }): Observable<any> {
    return this.http.post<any>(
      this.apiUrl,
      dato
    );
  }

  eliminarDato(ci: number): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${ci}`
    );
  }
  buscarDato(ci: number): Observable<any> {
  return this.http.get<any>(
    `${this.apiUrl}/${ci}`
  );
}

}