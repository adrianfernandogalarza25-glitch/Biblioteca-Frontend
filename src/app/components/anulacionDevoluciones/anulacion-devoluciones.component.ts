import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { MdevolResponse } from '../../models/mdevol-response';
import { DdevolResponse } from '../../models/ddevol-response';
import { MdevolService } from '../../services/mdevol.service';
import { DdevolService } from '../../services/ddevol.service';

@Component({
  selector: 'app-anulacion-devoluciones',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './anulacion-devoluciones.component.html'
})
export class AnulacionDevolucionesComponent implements OnInit {

  // DEVOLUCIONES
  devoluciones: MdevolResponse[] = [];
  devolucionSeleccionada: MdevolResponse | null = null;

  // DETALLE DE DEVOLUCION
  detallesDevolucion: DdevolResponse[] = [];

  // ANULAR / DAR DE BAJA DEVOLUCION
  devolucionAccion: MdevolResponse | null = null;
  mostrarConfirmacion: boolean = false;
  mensajeDeAnulado: boolean = false;
  anulando: boolean = false;

  // ERRORES DEL BACKEND
  mensajeError: string = '';

  // FILTROS
  filtroFechaInicio: string = '';
  filtroFechaFin: string = '';
  filtroEstudiante: string = '';
  busquedaEstudiante: string = '';

  estadoDevolucionSeleccionado: 'ACTIVOS' | 'BAJAS' | 'TODOS' = 'ACTIVOS';

  // PAGINACION MAESTRO
  paginaActual: number = 1;
  devolucionesPorPagina: number = 3;

  constructor(
    private mdevolService: MdevolService,
    private ddevolService: DdevolService
  ) {}

  ngOnInit(): void {
    this.cargarDevoluciones();
  }

  // CARGAR DEVOLUCIONES DTO
  cargarDevoluciones(): void {
    this.mdevolService.listarDevolucionesDto().subscribe({
      next: (datos) => {
        this.devoluciones = [...datos].sort((a, b) => b.codd - a.codd);

        if (this.devolucionSeleccionada) {
          const sigueVisible = this.devolucionesFiltradas.find(
            d => d.codd === this.devolucionSeleccionada?.codd
          );

          if (sigueVisible) {
            this.devolucionSeleccionada = sigueVisible;
            this.cargarDetallesDevolucion(sigueVisible.codd);
          } else {
            this.devolucionSeleccionada = null;
            this.detallesDevolucion = [];
          }
        }

        if (this.paginaActual > this.totalPaginas && this.totalPaginas > 0) {
          this.paginaActual = this.totalPaginas;
        }
      },
      error: (error) => {
        console.error('Error al cargar devoluciones:', error);
      }
    });
  }

  // SELECCIONAR DEVOLUCION
  seleccionarDevolucion(devolucion: MdevolResponse): void {
    this.devolucionSeleccionada = devolucion;
    this.cargarDetallesDevolucion(devolucion.codd);
  }

  // CARGAR DETALLES DE LA DEVOLUCION
  cargarDetallesDevolucion(codd: number): void {
    this.ddevolService.listarDdevolucionesPorCodd(codd).subscribe({
      next: (datos) => {
        this.detallesDevolucion = datos;
      },
      error: (error) => {
        console.error('Error al cargar detalle de devolución:', error);
      }
    });
  }

  // CAMBIO DE FILTROS
  cambiarFiltro(): void {
    this.paginaActual = 1;

    if (
      this.devolucionSeleccionada &&
      !this.devolucionesFiltradas.some(
        d => d.codd === this.devolucionSeleccionada?.codd
      )
    ) {
      this.devolucionSeleccionada = null;
      this.detallesDevolucion = [];
    }
  }

  // BUSCAR ESTUDIANTE
  buscarEstudiante(): void {
    this.busquedaEstudiante = this.filtroEstudiante.trim();
    this.cambiarFiltro();
  }

  // FILTRAR DEVOLUCIONES
  get devolucionesFiltradas(): MdevolResponse[] {
    const textoEstudiante = this.busquedaEstudiante.toLowerCase();

    return this.devoluciones.filter(devol => {
      const nombreCompleto =
        this.obtenerNombreEstudiante(devol).toLowerCase();

      const coincideEstudiante =
        textoEstudiante === '' ||
        nombreCompleto.includes(textoEstudiante);

      const coincideFechaInicio =
        this.filtroFechaInicio === '' ||
        devol.fecha >= this.filtroFechaInicio;

      const coincideFechaFin =
        this.filtroFechaFin === '' ||
        devol.fecha <= this.filtroFechaFin;

      const coincideEstado =
        this.estadoDevolucionSeleccionado === 'TODOS' ||
        (
          this.estadoDevolucionSeleccionado === 'ACTIVOS' &&
          devol.estado === 1
        ) ||
        (
          this.estadoDevolucionSeleccionado === 'BAJAS' &&
          devol.estado === 0
        );

      return (
        coincideEstudiante &&
        coincideFechaInicio &&
        coincideFechaFin &&
        coincideEstado
      );
    });
  }

  // OBTENER NOMBRE COMPLETO DEL ESTUDIANTE
  obtenerNombreEstudiante(devol: MdevolResponse): string {
    return `${devol.nombre ?? ''} ${devol.ap ?? ''} ${devol.am ?? ''}`
      .replace(/\s+/g, ' ')
      .trim();
  }

  // PAGINACION MAESTRO
  get devolucionesPaginadas(): MdevolResponse[] {
    const inicio = (this.paginaActual - 1) * this.devolucionesPorPagina;
    return this.devolucionesFiltradas.slice(
      inicio,
      inicio + this.devolucionesPorPagina
    );
  }

  get totalPaginas(): number {
    return Math.ceil(
      this.devolucionesFiltradas.length / this.devolucionesPorPagina
    );
  }

  get paginas(): number[] {
    return Array.from({ length: this.totalPaginas }, (_, i) => i + 1);
  }

  paginaAnterior(): void {
    if (this.paginaActual > 1) {
      this.paginaActual--;
    }
  }

  paginaSiguiente(): void {
    if (this.paginaActual < this.totalPaginas) {
      this.paginaActual++;
    }
  }

  irPagina(pagina: number): void {
    this.paginaActual = pagina;
  }

  // SOLICITAR ANULACION
  solicitarAnular(devolucion: MdevolResponse): void {
    if (this.anulando) {
      return;
    }

    this.mensajeError = '';
    this.devolucionAccion = devolucion;
    this.mostrarConfirmacion = true;
  }

  // CONFIRMAR ANULACION
  confirmarAnulacion(): void {
    if (!this.devolucionAccion || this.anulando) {
      return;
    }

    this.anulando = true;
    const codd = this.devolucionAccion.codd;

    this.mdevolService.anularDevolucion(codd).subscribe({
      next: () => {
        this.anulando = false;
        this.cerrarConfirmacion();
        this.cargarDevoluciones();
        this.mensajeDeAnulado = true;
      },
      error: (error) => {
        this.anulando = false;
        this.cerrarConfirmacion();

        const errores =
          error?.error?.errores ??
          (typeof error?.error === 'object' ? error.error : null);

        if (errores && !errores.message) {
          this.mensajeError = Object.values(errores).join(' ');
        } else {
          this.mensajeError =
            error?.error?.message ||
            (typeof error?.error === 'string' ? error.error : null) ||
            'No se pudo anular la devolución.';
        }
      }
    });
  }

  cerrarConfirmacion(): void {
    if (this.anulando) {
      return;
    }

    this.mostrarConfirmacion = false;
    this.devolucionAccion = null;
  }

  cerrarMensajeDeAnulado(): void {
    this.mensajeDeAnulado = false;
  }
}