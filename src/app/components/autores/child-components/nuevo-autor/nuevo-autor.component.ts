import {
  Component,
  EventEmitter,
  Input,
  Output
} from '@angular/core';

import { FormsModule } from '@angular/forms';

import { Autores } from '../../../../models/autores';
import { AutoresService } from '../../../../services/autores.service';

@Component({
  selector: 'app-nuevo-autor',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './nuevo-autor.component.html'
})
export class NuevoAutorComponent {

  @Input()
  mostrar: boolean = false;

  @Output()
  cerrar = new EventEmitter<void>();

  @Output()
  creado = new EventEmitter<void>();

  // DATOS
  nombre: string = '';
  ap: string = '';
  am: string = '';
  genero: string = '';

  // ERRORES
  errorNombre: string = '';
  errorAp: string = '';
  errorAm: string = '';
  errorApellido: string = '';
  errorGenero: string = '';
  mensajeError: string = '';

  // CONFIRMACION Y EXITO
  mostrarConfirmacion: boolean = false;
  mostrarExito: boolean = false;

  constructor(
    private autoresService: AutoresService
  ) {}

  // LIMPIAR ERRORES
  limpiarError(): void {
    this.errorNombre = '';
    this.errorAp = '';
    this.errorAm = '';
    this.errorApellido = '';
    this.errorGenero = '';
    this.mensajeError = '';
  }

  // LIMPIAR FORMULARIO
  limpiarFormulario(): void {
    this.nombre = '';
    this.ap = '';
    this.am = '';
    this.genero = '';
    this.mostrarConfirmacion = false;
    this.mostrarExito = false;
    this.limpiarError();
  }

  // CERRAR MODAL
  cerrarModal(): void {
    this.limpiarFormulario();
    this.cerrar.emit();
  }

  // VALIDAR Y ABRIR CONFIRMACION
  guardarAutor(): void {
    if (this.mostrarConfirmacion) {
      return;
    }

    this.limpiarError();
    this.mostrarConfirmacion = true;
  }

  // CANCELAR CONFIRMACION
  cancelarConfirmacion(): void {
    this.mostrarConfirmacion = false;
  }

  // CONFIRMAR CREACION
  confirmarCrearAutor(): void {
    this.mostrarConfirmacion = false;

    const nuevoAutor: Autores = {
      nombre: this.nombre.trim(),
      ap: this.ap.trim() || undefined,
      am: this.am.trim() || undefined,
      genero: this.genero
    };

    this.autoresService
      .crearAutor(nuevoAutor)
      .subscribe({

        next: () => {
          this.finalizar();
        },

        error: (error) => {
          this.errorNombre =
            error?.error?.nombre ?? '';

          this.errorAp =
            error?.error?.ap ?? '';

          this.errorAm =
            error?.error?.am ?? '';

          this.errorApellido =
            error?.error?.apellido ?? '';

          this.errorGenero =
            error?.error?.genero ?? '';

          if (
            !this.errorNombre &&
            !this.errorAp &&
            !this.errorAm &&
            !this.errorApellido &&
            !this.errorGenero
          ) {
            this.mensajeError =
              error?.error?.message ??
              (typeof error?.error === 'string'
                ? error.error
                : 'No se pudo registrar el autor.');
          }
        }

      });
  }

  // FINALIZAR REGISTRO
  finalizar(): void {
    this.creado.emit();
    this.mostrarExito = true;
  }

  // ACEPTAR MENSAJE DE EXITO
  aceptarExito(): void {
    this.limpiarFormulario();
    this.cerrar.emit();
  }
}