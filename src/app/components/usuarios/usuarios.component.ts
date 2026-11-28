import {
  Component,
  Input,
  Output,
  EventEmitter
} from '@angular/core';

import { FormsModule } from '@angular/forms';

import { Personas } from '../../models/personas';
import { UsuarioPersona } from '../../models/usuario-persona';

import { UsuariosService } from '../../services/usuarios.service';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './usuarios.component.html'
})
export class UsuariosComponent {

  // PERSONA
  personaSeleccionada: Personas | null = null;

  // USUARIO
  tieneUsuario: boolean = false;
  login: string = '';
  passwd: string = '';
  confirmarPasswd: string = '';

  // ERRORES
  errorLogin: string = '';
  errorPasswd: string = '';
  errorConfirmar: string = '';
  errorPersona: string = '';
  mensajeError: string = '';

  // CONFIRMACION
  mostrarConfirmacion: boolean = false;

  // INPUT PERSONA
  @Input()
  set persona(
    persona: Personas | null
  ) {
    this.personaSeleccionada = persona;

    if (persona) {
      this.limpiarFormulario();
      this.buscarUsuario();
    }
  }

  // INPUT MOSTRAR
  @Input()
  mostrar: boolean = false;

  // OUTPUT
  @Output()
  cerrar = new EventEmitter<void>();

  // CONSTRUCTOR
  constructor(
    private usuariosService: UsuariosService
  ) {}

  // BUSCAR USUARIO DE LA PERSONA
  buscarUsuario(): void {

    if (
      !this.personaSeleccionada ||
      this.personaSeleccionada.codper === undefined
    ) {
      return;
    }

    this.usuariosService
      .buscarPorPersona(
        this.personaSeleccionada.codper
      )
      .subscribe({

        next: (
          usuario: UsuarioPersona
        ) => {
          this.tieneUsuario = true;
          this.login = usuario.login;
        },

        error: (error) => {

          if (error.status === 404) {
            this.tieneUsuario = false;
            this.login = '';
          } else {
            console.error(
              'Error al buscar usuario:',
              error
            );
          }
        }

      });
  }

  // LIMPIAR ERRORES
  limpiarErrores(): void {
    this.errorLogin = '';
    this.errorPasswd = '';
    this.errorConfirmar = '';
    this.errorPersona = '';
    this.mensajeError = '';
  }

  // SOLICITAR GUARDADO
  solicitarGuardar(): void {

    this.limpiarErrores();

    // ESTA VALIDACION SE QUEDA EN FRONTEND
    if (
      this.passwd !==
      this.confirmarPasswd
    ) {
      this.errorConfirmar =
        'Las contraseñas no coinciden';

      return;
    }

    this.mostrarConfirmacion = true;
  }

  // CONFIRMAR GUARDADO
  confirmarModificar(): void {

    this.mostrarConfirmacion = false;

    if (this.tieneUsuario) {
      this.modificarPassword();
    } else {
      this.crearUsuario();
    }
  }

  // CANCELAR CONFIRMACION
  cancelarConfirmacion(): void {
    this.mostrarConfirmacion = false;
  }

  // CREAR USUARIO
  crearUsuario(): void {

    if (
      !this.personaSeleccionada ||
      this.personaSeleccionada.codper === undefined
    ) {
      return;
    }

    const usuario = {
      login: this.login.trim(),
      passwd: this.passwd,

      persona: {
        codper:
          this.personaSeleccionada.codper
      }
    };

    this.usuariosService
      .crearUsuario(usuario)
      .subscribe({

        next: () => {
          this.finalizar();
        },

        error: (error) => {

          console.error(
            'Error al crear usuario:',
            error
          );

          this.errorLogin =
            error?.error?.login ?? '';

          this.errorPasswd =
            error?.error?.passwd ?? '';

          this.errorPersona =
            error?.error?.persona ?? '';

          if (
            !this.errorLogin &&
            !this.errorPasswd &&
            !this.errorPersona
          ) {
            this.mensajeError =
              error?.error?.message ??
              error?.error ??
              'No se pudo crear el usuario.';
          }
        }

      });
  }

  // MODIFICAR CONTRASEÑA
  modificarPassword(): void {

    this.usuariosService
      .modificarPassword(
        this.login,
        this.passwd
      )
      .subscribe({

        next: () => {
          this.finalizar();
        },

        error: (error) => {

          console.error(
            'Error al modificar contraseña:',
            error
          );

          this.errorPasswd =
            error?.error?.passwd ?? '';

          if (!this.errorPasswd) {
            this.mensajeError =
              error?.error?.message ??
              error?.error ??
              'No se pudo modificar la contraseña.';
          }
        }

      });
  }

  // LIMPIAR FORMULARIO
  limpiarFormulario(): void {
    this.tieneUsuario = false;
    this.login = '';
    this.passwd = '';
    this.confirmarPasswd = '';

    this.mostrarConfirmacion = false;

    this.limpiarErrores();
  }

  // CERRAR MODAL
  cerrarModal(): void {
    this.limpiarFormulario();
    this.cerrar.emit();
  }

  // FINALIZAR
  finalizar(): void {
    this.limpiarFormulario();
    this.cerrar.emit();
  }
}