import { Component, Input, Output, EventEmitter } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin, Observable } from 'rxjs';

import { Personas } from '../../../../models/personas';
import { Telefonos } from '../../../../models/telefonos';

import { PersonasService } from '../../../../services/personas.service';
import { TelefonosService } from '../../../../services/telefonos.service';

@Component({
  selector: 'app-nueva-persona',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './nueva-persona.component.html'
})
export class NuevaPersonaComponent {

  // PERSONA
  nuevaPersona: Personas =
    this.crearPersonaVacia();

  // CEDULA
  nuevaCedula: number | null = null;

  // FOTO
  fotoSeleccionada: File | null = null;

  // TELEFONOS
  nuevoTelefono: number | null = null;
  telefonos: number[] = [];

  // ERRORES
  errorNombre: string = '';
  errorApellido: string = '';
  errorGenero: string = '';
  errorTipo: string = '';
  errorCedula: string = '';
  errorTelefono: string = '';

  // CONFIRMACION Y EXITO
  mostrarConfirmacion: boolean = false;
  mostrarExito: boolean = false;

  // INPUT
  @Input()
  mostrar: boolean = false;

  // OUTPUTS
  @Output()
  cerrar = new EventEmitter<void>();

  @Output()
  creado = new EventEmitter<void>();

  // CONSTRUCTOR
  constructor(
    private personasService: PersonasService,
    private telefonosService: TelefonosService
  ) {}

  // CREAR PERSONA VACIA
  crearPersonaVacia(): Personas {
    return {
      nombre: '',
      ap: '',
      am: '',
      genero: '',
      tipoper: 'P',
      foto: null,
      datos: null,
      telefonos: []
    };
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

  // AGREGAR TELEFONO
  agregarTelefono(): void {
    this.errorTelefono = '';

    if (
      this.nuevoTelefono === null ||
      this.nuevoTelefono <= 0
    ) {
      this.errorTelefono =
        'Ingrese un numero valido';

      return;
    }

    if (
      this.telefonos.includes(
        this.nuevoTelefono
      )
    ) {
      this.errorTelefono =
        'El telefono ya fue agregado';

      return;
    }

    this.telefonos.push(
      this.nuevoTelefono
    );

    this.nuevoTelefono = null;
  }

  // ELIMINAR TELEFONO
  eliminarTelefono(
    numero: number
  ): void {
    this.telefonos =
      this.telefonos.filter(
        telefono =>
          telefono !== numero
      );
  }

  // SELECCIONAR FOTO
  seleccionarFoto(
    event: Event
  ): void {
    const input =
      event.target as HTMLInputElement;

    if (
      input.files &&
      input.files.length > 0
    ) {
      const archivo =
        input.files[0];

      if (
        !archivo.type.startsWith(
          'image/'
        )
      ) {
        this.fotoSeleccionada = null;
        return;
      }

      this.fotoSeleccionada =
        archivo;
    }
  }

  // SOLICITAR REGISTRO
  solicitarRegistro(): void {
    this.limpiarErrores();
    this.mostrarConfirmacion = true;
  }

  // CONFIRMAR REGISTRO
  confirmarRegistro(): void {
    this.mostrarConfirmacion = false;
    this.guardarPersona();
  }

  // CANCELAR CONFIRMACION
  cancelarConfirmacion(): void {
    this.mostrarConfirmacion = false;
  }

  // GUARDAR PERSONA
  guardarPersona(): void {

    // PREPARAR CI
    if (
      this.nuevaCedula !== null
    ) {
      this.nuevaPersona.datos = {
        ci: this.nuevaCedula
      };
    } else {
      this.nuevaPersona.datos = null;
    }

    this.personasService
      .crearPersona(
        this.nuevaPersona
      )
      .subscribe({

        next: (personaCreada) => {

          if (
            personaCreada.codper ===
            undefined
          ) {
            return;
          }

          const codper =
            personaCreada.codper;

          const peticiones:
            Observable<unknown>[] = [];

          // SUBIR FOTO
          if (
            this.fotoSeleccionada !==
            null
          ) {
            peticiones.push(
              this.personasService
                .subirFoto(
                  codper,
                  this.fotoSeleccionada
                )
            );
          }

          // CREAR TELEFONOS
          this.telefonos.forEach(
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

          // FOTO / TELEFONOS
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
                  'Error al crear datos adicionales:',
                  error
                );
                this.creado.emit();
              }

            });

          } else {
            this.finalizar();
          }
        },

        error: (error) => {

          console.error(
            'Error al crear persona:',
            error
          );

          this.mostrarConfirmacion =
            false;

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

  // CERRAR MODAL
  cerrarModal(): void {
    this.limpiarFormulario();
    this.cerrar.emit();
  }

  // LIMPIAR FORMULARIO
  limpiarFormulario(): void {
    this.nuevaPersona =
      this.crearPersonaVacia();

    this.nuevaCedula = null;
    this.fotoSeleccionada = null;
    this.nuevoTelefono = null;
    this.telefonos = [];

    this.mostrarConfirmacion =
      false;
    this.mostrarExito =
      false;

    this.limpiarErrores();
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