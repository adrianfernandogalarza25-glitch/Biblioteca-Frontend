import {Component,Input,Output,EventEmitter} from '@angular/core';

import { FormsModule } from '@angular/forms';
import { forkJoin, Observable } from 'rxjs';

import { Personas } from '../../../../models/personas';
import { Telefonos } from '../../../../models/telefonos';

import { PersonasService } from '../../../../services/personas.service';
import { TelefonosService } from '../../../../services/telefonos.service';

@Component({
  selector: 'app-editar-persona',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './editar-persona.component.html'
})
export class EditarPersonaComponent {

  // PERSONA
  personaEditar: Personas | null = null;

  // CEDULA
  cedulaOriginal: number | null = null;
  cedulaEditar: number | null = null;

  // FOTO
  fotoSeleccionada: File | null = null;

  // TELEFONOS
  nuevoTelefono: number | null = null;
  telefonosOriginales: number[] = [];

  // ERRORES
  errorNombre: string = '';
  errorApellido: string = '';
  errorGenero: string = '';
  errorTipo: string = '';
  errorCedula: string = '';
  errorTelefono: string = '';

  // CONFIRMACION
  mostrarConfirmacion: boolean = false;

  // INPUT PERSONA
  @Input()
  set persona(persona: Personas | null) {
    this.nuevoTelefono = null;
    this.fotoSeleccionada = null;
    this.limpiarErrores();
    this.mostrarConfirmacion = false;

    if (persona) {
      this.telefonosOriginales = persona.telefonos.map(
        telefono => Number(telefono.id.numero)
      );

      this.cedulaOriginal =
        persona.datos?.ci ?? null;

      this.cedulaEditar =
        persona.datos?.ci ?? null;

      this.personaEditar = {
        ...persona,

        datos:
          persona.datos
            ? { ...persona.datos }
            : null,

        telefonos:
          persona.telefonos.map(
            telefono => ({
              ...telefono,
              id: {
                ...telefono.id,
                numero: Number(
                  telefono.id.numero
                )
              }
            })
          )
      };

    } else {
      this.personaEditar = null;
      this.telefonosOriginales = [];
      this.cedulaOriginal = null;
      this.cedulaEditar = null;
    }
  }

  // INPUT MOSTRAR
  @Input()
  mostrar: boolean = false;

  // OUTPUTS
  @Output()
  cerrar = new EventEmitter<void>();

  @Output()
  actualizado = new EventEmitter<void>();

  // CONSTRUCTOR
  constructor(
    private personasService: PersonasService,
    private telefonosService: TelefonosService
  ) {}

  // CERRAR MODAL
  cerrarModal(): void {
    this.limpiarErrores();
    this.nuevoTelefono = null;
    this.fotoSeleccionada = null;
    this.mostrarConfirmacion = false;
    this.cerrar.emit();
  }

  // LIMPIAR ERRORES
  limpiarErrores(): void {
    this.errorNombre = '';
    this.errorApellido = '';
    this.errorGenero = '';
    this.errorTipo = '';
    this.errorCedula = '';
    this.errorTelefono = '';
  }

  // SELECCIONAR FOTO
  seleccionarFoto(event: Event): void {
    const input =
      event.target as HTMLInputElement;

    if (
      input.files &&
      input.files.length > 0
    ) {
      const archivo =
        input.files[0];

      if (
        !archivo.type.startsWith('image/')
      ) {
        this.fotoSeleccionada = null;
        return;
      }

      this.fotoSeleccionada =
        archivo;
    }
  }

  // AGREGAR TELEFONO
  agregarTelefono(): void {
    this.errorTelefono = '';

    if (
      !this.personaEditar ||
      this.nuevoTelefono === null ||
      this.nuevoTelefono <= 0
    ) {
      this.errorTelefono =
        'Ingrese un número válido.';
      return;
    }

    const existe =
      this.personaEditar.telefonos.some(
        telefono =>
          Number(
            telefono.id.numero
          ) === this.nuevoTelefono
      );

    if (existe) {
      this.errorTelefono =
        'El teléfono ya fue agregado.';
      return;
    }

    const telefono: Telefonos = {
      id: {
        codper:
          this.personaEditar.codper ?? 0,

        numero:
          this.nuevoTelefono
      }
    };

    this.personaEditar.telefonos.push(
      telefono
    );

    this.nuevoTelefono = null;
  }

  // ELIMINAR TELEFONO
  eliminarTelefono(
    numero: number
  ): void {
    if (!this.personaEditar) {
      return;
    }

    this.personaEditar.telefonos =
      this.personaEditar.telefonos.filter(
        telefono =>
          Number(
            telefono.id.numero
          ) !== numero
      );
  }

  // SOLICITAR MODIFICACION
  solicitarModificar(): void {
    this.limpiarErrores();
    this.mostrarConfirmacion = true;
  }

  // CONFIRMAR MODIFICACION
  confirmarModificar(): void {
    if (!this.personaEditar) {
      return;
    }

    this.mostrarConfirmacion = false;

    this.personaEditar.datos =
      this.cedulaEditar !== null
        ? {
            ci: this.cedulaEditar
          }
        : null;

    this.guardarCambios();
  }

  // CANCELAR CONFIRMACION
  cancelarConfirmacion(): void {
    this.mostrarConfirmacion = false;
  }

  // GUARDAR CAMBIOS
  guardarCambios(): void {
    if (
      !this.personaEditar ||
      this.personaEditar.codper === undefined
    ) {
      return;
    }

    const codper =
      this.personaEditar.codper;

    const telefonosActuales =
      this.personaEditar.telefonos.map(
        telefono =>
          Number(
            telefono.id.numero
          )
      );

    const telefonosAgregar =
      telefonosActuales.filter(
        numero =>
          !this.telefonosOriginales
            .includes(numero)
      );

    const telefonosEliminar =
      this.telefonosOriginales.filter(
        numero =>
          !telefonosActuales
            .includes(numero)
      );

    this.personasService
      .actualizarPersona(
        this.personaEditar
      )
      .subscribe({

        next: () => {
          const peticiones:
            Observable<unknown>[] = [];

          // SUBIR FOTO
          if (
            this.fotoSeleccionada !== null
          ) {
            peticiones.push(
              this.personasService
                .subirFoto(
                  codper,
                  this.fotoSeleccionada
                )
            );
          }

          // AGREGAR TELEFONOS
          telefonosAgregar.forEach(
            numero => {
              const telefono:
                Telefonos = {
                  id: {
                    codper: codper,
                    numero: numero
                  },
                  persona: {
                    codper: codper
                  }
                };

              peticiones.push(
                this.telefonosService
                  .crearTelefono(
                    telefono
                  )
              );
            }
          );

          // ELIMINAR TELEFONOS
          telefonosEliminar.forEach(
            numero => {
              peticiones.push(
                this.telefonosService
                  .eliminarTelefono(
                    codper,
                    numero
                  )
              );
            }
          );

          // EJECUTAR FOTO / TELEFONOS
          if (
            peticiones.length > 0
          ) {
            forkJoin(
              peticiones
            ).subscribe({

              next: () => {
                this.finalizar();
              },

              error: (error) => {
                console.error(
                  'Error al guardar datos adicionales:',
                  error
                );
              }

            });

          } else {
            this.finalizar();
          }
        },

        error: (error) => {
          console.error(
            'Error al actualizar persona:',
            error
          );

          this.mostrarConfirmacion = false;

          this.errorNombre =
            error?.error?.nombre ?? '';

          this.errorApellido =
            error?.error?.apellido ?? '';

          this.errorGenero =
            error?.error?.genero ?? '';

          this.errorTipo =
            error?.error?.tipoper ?? '';

          // ERROR GENERAL DEL CI
          if (
            !this.errorNombre &&
            !this.errorApellido &&
            !this.errorGenero &&
            !this.errorTipo
          ) {
            this.errorCedula =
              error?.error?.message ??
              error?.error ??
              '';
          }
        }

      });
  }

  // FINALIZAR EDICION
  finalizar(): void {
    this.nuevoTelefono = null;
    this.fotoSeleccionada = null;
    this.limpiarErrores();
    this.mostrarConfirmacion = false;

    if (this.fotoSeleccionada !== null) {
    window.dispatchEvent(new Event('fotoActualizada'));
    }
    this.actualizado.emit();
    this.cerrar.emit();
  }
}