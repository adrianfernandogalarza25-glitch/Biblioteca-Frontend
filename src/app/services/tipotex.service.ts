import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { TipotexResponse } from '../models/tipotex-response';

@Injectable({
  providedIn: 'root'
})
export class TipotexService {

  private url = 'http://localhost:8081/tipotex';

  constructor(
    private http: HttpClient
  ) {}

  // LISTAR DTO
  listarTipotexDto(): Observable<TipotexResponse[]> {

    return this.http.get<TipotexResponse[]>(
      `${this.url}/dto`
    );
  }
}