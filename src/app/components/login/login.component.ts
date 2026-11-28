import { Component, Output, EventEmitter } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ FormsModule],
  templateUrl: './login.component.html'
})
export class LoginComponent {

  login: string = '';
  passwd: string = '';
  mensajeError: string = '';
  @Output() loginExitoso = new EventEmitter<void>();

  constructor(
    private authService: AuthService,
  ) {}

  iniciarSesion() {
    this.authService.login(
      this.login,
      this.passwd
    ).subscribe({
      next: (response) => {
        localStorage.setItem('login', response.username);
        localStorage.setItem('token', response.token);
        localStorage.setItem('fecha', response.fecha);
        this.loginExitoso.emit();
      },

      error: (error) => {
        this.mensajeError = error.error.message;
       console.log('Código:', error.status);
       console.log('Mensaje:', error.error.message);
      }
    })

  }
  limpiarError(): void {
  this.mensajeError = '';
}
}