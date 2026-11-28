import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { EscribenResponse } from '../models/escriben-response';

@Injectable({
  providedIn: 'root'
})
export class EscribenService {

  private url = 'http://localhost:8081/escriben';

  constructor(
    private http: HttpClient
  ) {}

  // LISTAR DTO
  listarEscribenDto(): Observable<EscribenResponse[]> {
    return this.http.get<EscribenResponse[]>(
      `${this.url}/dto`
    );
  }
}