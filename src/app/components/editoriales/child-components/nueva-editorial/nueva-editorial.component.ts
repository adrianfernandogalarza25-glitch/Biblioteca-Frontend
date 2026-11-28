import {
  Component,
  EventEmitter,
  Input,
  Output
} from '@angular/core';

import { FormsModule } from '@angular/forms';

import { Editoriales } from '../../../../models/editoriales';
import { EditorialesService } from '../../../../services/editoriales.service';

@Component({
  selector: 'app-nueva-editorial',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './nueva-editorial.component.html'
})
export class NuevaEditorialComponent {

  // MOSTRAR MODAL
  @Input()
  mostrar: boolean = false;

  // EVENTOS
  @Output()
  cerrar = new EventEmitter<void>();

  @Output()
  creado = new EventEmitter<void>();

  // DATOS
  nombre: string = '';

  // ERRORES
  errorNombre: string = '';
  mensajeError: string = '';

  // CONFIRMACION Y EXITO
  mostrarConfirmacion: boolean = false;
  mostrarExito: boolean = false;

  constructor(
    private editorialesService: EditorialesService
  ) {}

  // LIMPIAR ERRORES
  limpiarError(): void {
    this.errorNombre = '';
    this.mensajeError = '';
  }

  // LIMPIAR FORMULARIO
  limpiarFormulario(): void {
    this.nombre = '';
    this.mostrarConfirmacion = false;
    this.mostrarExito = false;
    this.limpiarError();
  }

  // CERRAR MODAL
  cerrarModal(): void {
    this.limpiarFormulario();
    this.cerrar.emit();
  }

  // ABRIR CONFIRMACION
  guardarEditorial(): void {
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
  confirmarCrearEditorial(): void {
    this.mostrarConfirmacion = false;

    const nuevaEditorial: Editoriales = {
      nombre: this.nombre.trim()
    };

    this.editorialesService
      .crearEditorial(nuevaEditorial)
      .subscribe({

        next: () => {
          this.finalizar();
        },

        error: (error) => {
          console.error(
            'Error al crear editorial:',
            error
          );

          this.errorNombre =
            error?.error?.nombre ?? '';

          if (!this.errorNombre) {
            this.mensajeError =
              error?.error?.message ??
              (typeof error?.error === 'string'
                ? error.error
                : 'No se pudo registrar la editorial.');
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