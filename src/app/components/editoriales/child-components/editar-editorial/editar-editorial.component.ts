import {
  Component,
  EventEmitter,
  Input,
  Output,
  SimpleChanges
} from '@angular/core';

import { FormsModule } from '@angular/forms';

import { Editoriales } from '../../../../models/editoriales';
import { EditorialesService } from '../../../../services/editoriales.service';

@Component({
  selector: 'app-editar-editorial',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './editar-editorial.component.html'
})
export class EditarEditorialComponent {

  // INPUTS
  @Input()
  editorial: Editoriales | null = null;

  @Input()
  mostrar: boolean = false;

  // OUTPUTS
  @Output()
  cerrar = new EventEmitter<void>();

  @Output()
  actualizado = new EventEmitter<void>();

  // DATOS
  nombre: string = '';

  // ERRORES
  errorNombre: string = '';
  mensajeError: string = '';

  // CONFIRMACION
  mostrarConfirmacion: boolean = false;

  constructor(
    private editorialesService: EditorialesService
  ) {}

  // CARGAR DATOS
  ngOnChanges(
    changes: SimpleChanges
  ): void {
    if (
      changes['editorial'] &&
      this.editorial
    ) {
      this.nombre = this.editorial.nombre;
      this.limpiarError();
      this.mostrarConfirmacion = false;
    }
  }

  // CERRAR MODAL
  cerrarModal(): void {
    this.limpiarError();
    this.mostrarConfirmacion = false;
    this.cerrar.emit();
  }

  // SOLICITAR MODIFICACION
  guardarCambios(): void {
    if (
      !this.editorial ||
      this.editorial.code === undefined ||
      this.mostrarConfirmacion
    ) {
      return;
    }

    this.limpiarError();
    this.mostrarConfirmacion = true;
  }

  // CONFIRMAR MODIFICACION
  confirmarModificar(): void {
    if (
      !this.editorial ||
      this.editorial.code === undefined
    ) {
      return;
    }

    this.mostrarConfirmacion = false;

    const editorialActualizada: Editoriales = {
      nombre: this.nombre.trim(),
      estado: this.editorial.estado
    };

    this.editorialesService
      .actualizarEditorial(
        this.editorial.code,
        editorialActualizada
      )
      .subscribe({

        next: () => {
          this.actualizado.emit();
          this.cerrar.emit();
        },

        error: (error) => {
          console.error(
            'Error al actualizar editorial:',
            error
          );

          this.errorNombre =
            error?.error?.nombre ?? '';

          if (!this.errorNombre) {
            this.mensajeError =
              error?.error?.message ??
              (typeof error?.error === 'string'
                ? error.error
                : 'No se pudo actualizar la editorial.');
          }
        }

      });
  }

  // CANCELAR CONFIRMACION
  cancelarConfirmacion(): void {
    this.mostrarConfirmacion = false;
  }

  // LIMPIAR ERRORES
  limpiarError(): void {
    this.errorNombre = '';
    this.mensajeError = '';
  }
}