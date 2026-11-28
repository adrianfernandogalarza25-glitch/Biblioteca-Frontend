import {
  Component,
  EventEmitter,
  Input,
  Output
} from '@angular/core';

import { FormsModule } from '@angular/forms';

import { Tipos } from '../../../../models/tipos';
import { TiposService } from '../../../../services/tipos.service';

@Component({
  selector: 'app-nuevo-tipo',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './nuevo-tipo.component.html'
})
export class NuevoTipoComponent {

  // INPUT
  @Input()
  mostrar: boolean = false;

  // OUTPUTS
  @Output()
  cerrar = new EventEmitter<void>();

  @Output()
  creado = new EventEmitter<void>();

  // DATOS
  nombre: string = '';
  conDocumento: boolean = false;

  // ERRORES
  errorNombre: string = '';
  errorSw: string = '';
  mensajeError: string = '';

  // CONFIRMACION Y EXITO
  mostrarConfirmacion: boolean = false;
  mostrarExito: boolean = false;

  constructor(
    private tiposService: TiposService
  ) {}

  // LIMPIAR ERRORES
  limpiarError(): void {
    this.errorNombre = '';
    this.errorSw = '';
    this.mensajeError = '';
  }

  // LIMPIAR FORMULARIO
  limpiarFormulario(): void {
    this.nombre = '';
    this.conDocumento = false;
    this.mostrarConfirmacion = false;
    this.mostrarExito = false;
    this.limpiarError();
  }

  // CERRAR MODAL
  cerrarModal(): void {
    this.limpiarFormulario();
    this.cerrar.emit();
  }

  // SOLICITAR CREACION
  guardarTipo(): void {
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
  confirmarCrearTipo(): void {
    this.mostrarConfirmacion = false;

    const nuevoTipo: Tipos = {
      nombre: this.nombre.trim(),
      sw: this.conDocumento ? 1 : 0
    };

    this.tiposService
      .crearTipo(nuevoTipo)
      .subscribe({

        next: () => {
          this.finalizar();
        },

        error: (error) => {
          console.error(
            'Error al crear tipo:',
            error
          );

          this.errorNombre =
            error?.error?.nombre ?? '';

          this.errorSw =
            error?.error?.sw ?? '';

          if (!this.errorNombre && !this.errorSw) {
            this.mensajeError =
              error?.error?.message ??
              (typeof error?.error === 'string'
                ? error.error
                : 'No se pudo registrar el tipo.');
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