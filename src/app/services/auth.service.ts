import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private apiUrl = 'http://localhost:8081/auth';

  constructor(private http: HttpClient) {}

  login(login: string, passwd: string): Observable<any> {

    const datos = {
      login: login,
      passwd: passwd
    };

    return this.http.post(
      `${this.apiUrl}/login`,
      datos
    );
  }
}