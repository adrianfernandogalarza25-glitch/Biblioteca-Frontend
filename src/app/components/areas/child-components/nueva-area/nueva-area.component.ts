import {
  Component,
  EventEmitter,
  Input,
  Output
} from '@angular/core';

import { FormsModule } from '@angular/forms';

import { Areas } from '../../../../models/areas';
import { AreasService } from '../../../../services/areas.service';

@Component({
  selector: 'app-nueva-area',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './nueva-area.component.html'
})
export class NuevaAreaComponent {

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
    private areasService: AreasService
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
  guardarArea(): void {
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
  confirmarCrearArea(): void {
    this.mostrarConfirmacion = false;

    const nuevaArea: Areas = {
      nombre: this.nombre.trim()
    };

    this.areasService
      .crearArea(nuevaArea)
      .subscribe({

        next: () => {
          this.finalizar();
        },

        error: (error) => {
          console.error(
            'Error al crear área:',
            error
          );

          this.errorNombre =
            error?.error?.nombre ?? '';

          if (!this.errorNombre) {
            this.mensajeError =
              error?.error?.message ??
              (typeof error?.error === 'string'
                ? error.error
                : 'No se pudo registrar el área.');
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