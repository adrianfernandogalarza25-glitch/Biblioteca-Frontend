import {
  Component,
  EventEmitter,
  Input,
  Output,
  SimpleChanges
} from '@angular/core';

import { FormsModule } from '@angular/forms';

import { Tipos } from '../../../../models/tipos';
import { TiposService } from '../../../../services/tipos.service';

@Component({
  selector: 'app-editar-tipo',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './editar-tipo.component.html'
})
export class EditarTipoComponent {

  // INPUTS
  @Input()
  tipo: Tipos | null = null;

  @Input()
  mostrar: boolean = false;

  // OUTPUTS
  @Output()
  cerrar = new EventEmitter<void>();

  @Output()
  actualizado = new EventEmitter<void>();

  // DATOS
  nombre: string = '';
  conDocumento: boolean = false;

  // ERRORES
  errorNombre: string = '';
  errorSw: string = '';
  mensajeError: string = '';

  // CONFIRMACION
  mostrarConfirmacion: boolean = false;

  constructor(
    private tiposService: TiposService
  ) {}

  // CARGAR DATOS DEL TIPO
  ngOnChanges(
    changes: SimpleChanges
  ): void {
    if (
      changes['tipo'] &&
      this.tipo
    ) {
      this.nombre = this.tipo.nombre;
      this.conDocumento = this.tipo.sw === 1;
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
      !this.tipo ||
      this.tipo.codtipo === undefined ||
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
      !this.tipo ||
      this.tipo.codtipo === undefined
    ) {
      return;
    }

    this.mostrarConfirmacion = false;

    const tipoActualizado: Tipos = {
      nombre: this.nombre.trim(),
      estado: this.tipo.estado,
      sw: this.conDocumento ? 1 : 0
    };

    this.tiposService
      .actualizarTipo(
        this.tipo.codtipo,
        tipoActualizado
      )
      .subscribe({

        next: () => {
          this.actualizado.emit();
          this.cerrar.emit();
        },

        error: (error) => {
          console.error(
            'Error al actualizar tipo:',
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
                : 'No se pudo actualizar el tipo.');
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
    this.errorSw = '';
    this.mensajeError = '';
  }
}