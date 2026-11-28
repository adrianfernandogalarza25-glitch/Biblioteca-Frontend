import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges
} from '@angular/core';

import { FormsModule } from '@angular/forms';

import { CrearPrestamo } from '../../../../models/crear-prestamo';
import { Personas } from '../../../../models/personas';
import { Ejemplares } from '../../../../models/ejemplares';

import { MprestamoService } from '../../../../services/mprestamo.service';
import { PersonasService } from '../../../../services/personas.service';
import { EjemplaresService } from '../../../../services/ejemplares.service';

@Component({
  selector: 'app-nuevo-prestamo',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './nuevo-prestamo.component.html'
})
export class NuevoPrestamoComponent implements OnChanges {

  // INPUT
  @Input()
  mostrar: boolean = false;

  // OUTPUTS
  @Output()
  cerrar = new EventEmitter<void>();

  @Output()
  creado = new EventEmitter<number>();

  // LISTAS
  estudiantes: Personas[] = [];
  ejemplaresDisponibles: Ejemplares[] = [];

  // DATOS
  fecha: string = '';
  fini: string = '';
  ffin: string = '';
  tipopres: number = 1;
  ci: number | null = null;

  filasEjemplares: { codinv: number | null }[] = [
    { codinv: null }
  ];

  // ERRORES
  errorFecha: string = '';
  errorFini: string = '';
  errorFfin: string = '';
  errorTipopres: string = '';
  errorCi: string = '';
  errorEjemplares: string = '';
  mensajeError: string = '';

  // ESTADO
  mostrarConfirmacion: boolean = false;
  guardando: boolean = false;

  constructor(
    private mprestamoService: MprestamoService,
    private personasService: PersonasService,
    private ejemplaresService: EjemplaresService
  ) {}

  // DETECTAR APERTURA DEL MODAL
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['mostrar'] && this.mostrar) {
      this.inicializarDatos();
      this.cargarEstudiantes();
      this.cargarEjemplaresDisponibles();
    }
  }

  // INICIALIZAR DATOS
  inicializarDatos(): void {
    const hoy = this.obtenerFechaActual();

    this.fecha = hoy;
    this.fini = hoy;
    this.ffin = hoy;
    this.tipopres = 1;
    this.ci = null;

    this.filasEjemplares = [
      { codinv: null }
    ];

    this.limpiarError();
    this.mostrarConfirmacion = false;
    this.guardando = false;
  }

  // FECHA ACTUAL (YYYY-MM-DD)
  obtenerFechaActual(): string {
    const hoy = new Date();
    const year = hoy.getFullYear();
    const month = String(hoy.getMonth() + 1).padStart(2, '0');
    const day = String(hoy.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  // CARGAR ESTUDIANTES ACTIVOS POR ROL
  cargarEstudiantes(): void {
    this.personasService
      .listarEstudiantes()
      .subscribe({
        next: (datos) => {
          this.estudiantes = datos.sort((a, b) =>
            this.obtenerNombreCompleto(a).localeCompare(this.obtenerNombreCompleto(b))
          );
        },
        error: (error) => {
          console.error('Error al cargar estudiantes:', error);
        }
      });
  }

  // CARGAR EJEMPLARES LIBRES Y ACTIVOS
  cargarEjemplaresDisponibles(): void {
    this.ejemplaresService
      .listarEjemplares()
      .subscribe({
        next: (datos) => {
          this.ejemplaresDisponibles = datos
            .filter(
              ejemplar =>
                ejemplar.estado === 1 &&
                ejemplar.disponible === 1
            )
            .sort((a, b) => {
              const cmpTitulo = a.texto.titulo.localeCompare(b.texto.titulo);
              return cmpTitulo !== 0 ? cmpTitulo : a.codinv - b.codinv;
            });
        },
        error: (error) => {
          console.error('Error al cargar ejemplares:', error);
        }
      });
  }

  // AGREGAR FILA DE EJEMPLAR (+)
  agregarFilaEjemplar(): void {
    if (this.filasEjemplares.length >= this.ejemplaresDisponibles.length) {
      return;
    }

    this.limpiarError();
    this.filasEjemplares.push({ codinv: null });
  }

  // ELIMINAR FILA DE EJEMPLAR (X)
  eliminarFilaEjemplar(index: number): void {
    this.limpiarError();

    if (this.filasEjemplares.length > 1) {
      this.filasEjemplares.splice(index, 1);
    } else {
      this.filasEjemplares[0].codinv = null;
    }
  }

  // EJEMPLARES DISPONIBLES POR FILA (SIN DUPLICADOS)
  obtenerEjemplaresParaFila(indexActual: number): Ejemplares[] {
    const elegidosEnOtrasFilas = this.filasEjemplares
      .filter(
        (_, i) =>
          i !== indexActual &&
          this.filasEjemplares[i].codinv !== null
      )
      .map(fila => Number(fila.codinv));

    return this.ejemplaresDisponibles.filter(
      ejemplar => !elegidosEnOtrasFilas.includes(ejemplar.codinv)
    );
  }

  // CERRAR MODAL
  cerrarModal(): void {
    if (this.guardando) {
      return;
    }

    this.limpiarError();
    this.mostrarConfirmacion = false;
    this.cerrar.emit();
  }

  // SOLICITAR CREACION
  guardarPrestamo(): void {
    if (this.guardando || this.mostrarConfirmacion) {
      return;
    }

    this.limpiarError();
    this.mostrarConfirmacion = true;
  }

  // CONFIRMAR CREACION
  confirmarCrearPrestamo(): void {
    if (this.guardando) {
      return;
    }

    this.guardando = true;

    const ejemplaresSeleccionados = this.filasEjemplares
      .filter(fila => fila.codinv !== null)
      .map(fila => Number(fila.codinv));

    const nuevoPrestamo: CrearPrestamo = {
      ci: this.ci !== null ? Number(this.ci) : (null as any),
      fecha: this.fecha || (null as any),
      fini: this.fini || (null as any),
      ffin: this.ffin || (null as any),
      tipopres: Number(this.tipopres),
      ejemplares: ejemplaresSeleccionados
    };

    this.mprestamoService
      .crearPrestamoCompleto(nuevoPrestamo)
      .subscribe({
        next: (prestamoGuardado) => {
          this.guardando = false;
          this.mostrarConfirmacion = false;

          this.creado.emit(prestamoGuardado?.codp);
          this.cerrar.emit();
        },
        error: (error) => {
          this.guardando = false;
          this.mostrarConfirmacion = false;

          console.error('Error al crear préstamo:', error);

          const erroresBackend =
            error?.error?.errores ?? error?.error ?? {};

          this.errorFecha = erroresBackend?.fecha ?? '';
          this.errorFini = erroresBackend?.fini ?? '';
          this.errorFfin = erroresBackend?.ffin ?? '';
          this.errorTipopres = erroresBackend?.tipopres ?? '';
          this.errorCi = erroresBackend?.ci ?? '';
          this.errorEjemplares = erroresBackend?.ejemplares ?? '';

          const hayErrorCampo =
            this.errorFecha ||
            this.errorFini ||
            this.errorFfin ||
            this.errorTipopres ||
            this.errorCi ||
            this.errorEjemplares;

          if (!hayErrorCampo) {
            this.mensajeError =
              error?.error?.message ??
              (typeof error?.error === 'string' ? error.error : null) ??
              'No se pudo registrar el préstamo.';
          }
        }
      });
  }

  // CANCELAR CONFIRMACION
  cancelarConfirmacion(): void {
    if (this.guardando) {
      return;
    }

    this.mostrarConfirmacion = false;
  }

  // LIMPIAR ERRORES
  limpiarError(): void {
    this.errorFecha = '';
    this.errorFini = '';
    this.errorFfin = '';
    this.errorTipopres = '';
    this.errorCi = '';
    this.errorEjemplares = '';
    this.mensajeError = '';
  }

  // OBTENER NOMBRE COMPLETO
  obtenerNombreCompleto(persona: Personas): string {
    return `${persona.nombre ?? ''} ${persona.ap ?? ''} ${persona.am ?? ''}`
      .replace(/\s+/g, ' ')
      .trim();
  }
}