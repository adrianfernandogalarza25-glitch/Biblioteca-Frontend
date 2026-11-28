import {
  Component,
  EventEmitter,
  Input,
  Output,
  SimpleChanges
} from '@angular/core';

import { FormsModule } from '@angular/forms';

import { Autores } from '../../../../models/autores';
import { AutoresService } from '../../../../services/autores.service';

@Component({
  selector: 'app-editar-autor',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './editar-autor.component.html'
})
export class EditarAutorComponent {

  @Input()
  autor: Autores | null = null;

  @Input()
  mostrar: boolean = false;

  @Output()
  cerrar = new EventEmitter<void>();

  @Output()
  actualizado = new EventEmitter<void>();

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

  // CONFIRMACION
  mostrarConfirmacion: boolean = false;

  constructor(
    private autoresService: AutoresService
  ) {}

  // CARGAR DATOS DEL AUTOR
  ngOnChanges(
    changes: SimpleChanges
  ): void {
    if (
      changes['autor'] &&
      this.autor
    ) {
      this.nombre = this.autor.nombre;
      this.ap = this.autor.ap ?? '';
      this.am = this.autor.am ?? '';
      this.genero = this.autor.genero;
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

  // VALIDAR Y ABRIR CONFIRMACION
  guardarCambios(): void {
    if (
      !this.autor ||
      this.autor.coda === undefined ||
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
      !this.autor ||
      this.autor.coda === undefined
    ) {
      return;
    }

    this.mostrarConfirmacion = false;

    const autorActualizado: Autores = {
      nombre: this.nombre.trim(),
      ap: this.ap.trim() || undefined,
      am: this.am.trim() || undefined,
      genero: this.genero,
      estado: this.autor.estado
    };

    this.autoresService
      .actualizarAutor(
        this.autor.coda,
        autorActualizado
      )
      .subscribe({

        next: () => {
          this.actualizado.emit();
          this.cerrar.emit();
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
                : 'No se pudo actualizar el autor.');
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
    this.errorAp = '';
    this.errorAm = '';
    this.errorApellido = '';
    this.errorGenero = '';
    this.mensajeError = '';
  }
}