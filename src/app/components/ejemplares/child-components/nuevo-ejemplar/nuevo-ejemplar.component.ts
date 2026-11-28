import {
  Component,
  EventEmitter,
  Input,
  Output
} from '@angular/core';

import { FormsModule } from '@angular/forms';

import { TextosResponse } from '../../../../models/textos-response';
import { CrearEjemplar } from '../../../../models/crearEjemplar';

import { EjemplaresService } from '../../../../services/ejemplares.service';

@Component({
  selector: 'app-nuevo-ejemplar',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './nuevo-ejemplar.component.html'
})
export class NuevoEjemplarComponent {

  // MOSTRAR MODAL
  @Input()
  mostrar: boolean = false;

  // TEXTO SELECCIONADO
  @Input()
  texto: TextosResponse | null = null;

  // EVENTOS
  @Output()
  cerrar = new EventEmitter<void>();

  @Output()
  creado = new EventEmitter<void>();

  // DATOS
  codinv: number | null = null;

  // ERRORES DEL BACKEND
  errorCodinv: string = '';
  errorTexto: string = '';
  mensajeError: string = '';

  // CONFIRMACION Y EXITO
  mostrarConfirmacion: boolean = false;
  mostrarExito: boolean = false;

  constructor(
    private ejemplaresService: EjemplaresService
  ) {}

  // ABRIR CONFIRMACION
  guardarEjemplar(): void {
    if (this.mostrarConfirmacion) {
      return;
    }

    this.limpiarErrores();
    this.mostrarConfirmacion = true;
  }

  // CONFIRMAR CREACION
  confirmarCrearEjemplar(): void {
    if (!this.texto) {
      return;
    }

    this.mostrarConfirmacion = false;
    this.limpiarErrores();

    const nuevoEjemplar: CrearEjemplar = {
      codinv: this.codinv,
      codt: this.texto.codt
    };

    this.ejemplaresService
      .crearEjemplar(nuevoEjemplar)
      .subscribe({
        next: () => {
          this.finalizar();
        },
        error: (error) => {
          console.error('Error al crear ejemplar:', error);

          this.errorCodinv = error?.error?.codinv ?? '';
          this.errorTexto = error?.error?.texto ?? '';

          if (!this.errorCodinv && !this.errorTexto) {
            this.mensajeError =
              error?.error?.message ??
              (typeof error?.error === 'string'
                ? error.error
                : 'No se pudo registrar el ejemplar.');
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
    this.limpiarErrores();
    this.mostrarExito = false;
    this.cerrar.emit();
  }

  // CANCELAR CONFIRMACION
  cancelarConfirmacion(): void {
    this.mostrarConfirmacion = false;
  }

  // CERRAR MODAL
  cerrarModal(): void {
    this.limpiarFormulario();
    this.limpiarErrores();
    this.mostrarConfirmacion = false;
    this.mostrarExito = false;
    this.cerrar.emit();
  }

  // LIMPIAR FORMULARIO
  limpiarFormulario(): void {
    this.codinv = null;
  }

  // LIMPIAR ERRORES
  limpiarErrores(): void {
    this.errorCodinv = '';
    this.errorTexto = '';
    this.mensajeError = '';
  }

  // LIMPIAR ERROR DEL CAMPO
  limpiarError(campo: string): void {
    if (campo === 'codinv') {
      this.errorCodinv = '';
    }

    this.mensajeError = '';
  }
}