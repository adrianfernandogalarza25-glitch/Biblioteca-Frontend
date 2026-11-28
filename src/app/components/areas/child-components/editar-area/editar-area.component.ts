import {
  Component,
  EventEmitter,
  Input,
  Output,
  SimpleChanges
} from '@angular/core';

import { FormsModule } from '@angular/forms';

import { Areas } from '../../../../models/areas';
import { AreasService } from '../../../../services/areas.service';

@Component({
  selector: 'app-editar-area',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './editar-area.component.html'
})
export class EditarAreaComponent {

  // INPUTS
  @Input()
  area: Areas | null = null;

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
    private areasService: AreasService
  ) {}

  // CARGAR DATOS DEL AREA
  ngOnChanges(
    changes: SimpleChanges
  ): void {

    if (
      changes['area'] &&
      this.area
    ) {
      this.nombre = this.area.nombre;

      this.errorNombre = '';
      this.mensajeError = '';
      this.mostrarConfirmacion = false;
    }
  }

  // CERRAR MODAL
  cerrarModal(): void {
    this.errorNombre = '';
    this.mensajeError = '';
    this.mostrarConfirmacion = false;

    this.cerrar.emit();
  }

  // SOLICITAR MODIFICACION
  guardarCambios(): void {

    if (
      !this.area ||
      this.area.coda === undefined ||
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
      !this.area ||
      this.area.coda === undefined
    ) {
      return;
    }

    const areaActualizada: Areas = {
      nombre: this.nombre.trim(),
      estado: this.area.estado
    };

    this.areasService
      .actualizarArea(
        this.area.coda,
        areaActualizada
      )
      .subscribe({

        next: () => {
          this.mostrarConfirmacion = false;

          this.actualizado.emit();
          this.cerrar.emit();
        },

        error: (error) => {
          this.mostrarConfirmacion = false;

          console.error(
            'Error al actualizar área:',
            error
          );

          this.errorNombre =
            error?.error?.nombre ?? '';

          if (!this.errorNombre) {
            this.mensajeError =
              error?.error?.message ??
              error?.error ??
              'No se pudo actualizar el área.';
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