import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges
} from '@angular/core';

import { FormsModule } from '@angular/forms';

import { Ejemplares } from '../../../../models/ejemplares';
import { ActualizarEjemplar } from '../../../../models/actualizarEjemplar';

import { EjemplaresService } from '../../../../services/ejemplares.service';

@Component({
  selector: 'app-editar-ejemplar',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './editar-ejemplar.component.html'
})
export class EditarEjemplarComponent implements OnChanges {

  // MOSTRAR MODAL
  @Input()
  mostrar: boolean = false;

  // EJEMPLAR A EDITAR
  @Input()
  ejemplar: Ejemplares | null = null;

  // EVENTOS
  @Output()
  cerrar = new EventEmitter<void>();

  @Output()
  actualizado = new EventEmitter<void>();

  // DATOS
  codinvActual: number | null = null;
  nuevoCodinv: number | null = null;

  // ERRORES
  errorNuevoCodinv: string = '';
  mensajeError: string = '';

  // CONFIRMACION
  mostrarConfirmacion: boolean = false;

  constructor(
    private ejemplaresService: EjemplaresService
  ) {}

  // DETECTAR EJEMPLAR SELECCIONADO
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['ejemplar'] || changes['mostrar']) {
      if (this.mostrar && this.ejemplar) {
        this.cargarDatos();
      }
    }
  }

  // CARGAR DATOS
  cargarDatos(): void {
    if (!this.ejemplar) {
      return;
    }

    this.codinvActual = this.ejemplar.codinv;
    this.nuevoCodinv = this.ejemplar.codinv;
    this.mostrarConfirmacion = false;

    this.limpiarErrores();
  }

  // ABRIR CONFIRMACION
  guardarCambios(): void {
    if (this.mostrarConfirmacion) {
      return;
    }

    this.limpiarErrores();

    if (this.nuevoCodinv !== null && this.nuevoCodinv === this.codinvActual) {
      this.errorNuevoCodinv = 'El nuevo número de inventario debe ser diferente al actual.';
      return;
    }

    this.mostrarConfirmacion = true;
  }

  // CONFIRMAR ACTUALIZACION
  confirmarActualizar(): void {
    if (!this.ejemplar || this.codinvActual === null) {
      return;
    }

    this.mostrarConfirmacion = false;
    this.limpiarErrores();

    const ejemplarActualizado: ActualizarEjemplar = {
      nuevoCodinv: this.nuevoCodinv,
      estado: this.ejemplar.estado
    };

    this.ejemplaresService
      .actualizarEjemplar(this.codinvActual, ejemplarActualizado)
      .subscribe({
        next: () => {
          this.actualizado.emit();
          this.cerrarModal();
        },
        error: (error) => {
          console.error('Error al actualizar ejemplar:', error);

          this.errorNuevoCodinv = error?.error?.nuevoCodinv ?? '';

          if (!this.errorNuevoCodinv) {
            this.mensajeError =
              error?.error?.message ??
              (typeof error?.error === 'string'
                ? error.error
                : 'No se pudo actualizar el ejemplar.');
          }
        }
      });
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
    this.cerrar.emit();
  }

  // LIMPIAR FORMULARIO
  limpiarFormulario(): void {
    this.codinvActual = null;
    this.nuevoCodinv = null;
  }

  // LIMPIAR ERRORES
  limpiarErrores(): void {
    this.errorNuevoCodinv = '';
    this.mensajeError = '';
  }

  // LIMPIAR ERROR DEL CAMPO
  limpiarError(): void {
    this.errorNuevoCodinv = '';
    this.mensajeError = '';
  }
}