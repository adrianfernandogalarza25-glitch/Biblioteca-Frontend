import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Procesos } from '../models/procesos';

@Injectable({
  providedIn: 'root'
})
export class ProcesosService {

  private url = 'http://localhost:8081/procesos';

  constructor(
    private http: HttpClient
  ) {}

  listarProcesos(): Observable<Procesos[]> {
    return this.http.get<Procesos[]>(this.url);
  }
}