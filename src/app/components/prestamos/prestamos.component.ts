import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { MprestamoResponse } from '../../models/mprestamo-response';
import { DprestamoResponse } from '../../models/dprestamo-response';

import { MprestamoService } from '../../services/mprestamo.service';
import { DprestamoService } from '../../services/dprestamo.service';
import { NuevoPrestamoComponent } from './child-components/nuevo-prestamo/nuevo-prestamo.component';

@Component({
  selector: 'app-prestamos',
  standalone: true,
  imports: [
    FormsModule,
    NuevoPrestamoComponent
  ],
  templateUrl: './prestamos.component.html'
})
export class PrestamosComponent implements OnInit {

  // PRESTAMOS
  prestamos: MprestamoResponse[] = [];
  prestamoSeleccionado: MprestamoResponse | null = null;
  mostrarNuevoPrestamo: boolean = false;
  mensajeDeGuardado: boolean = false;

  // DETALLE DE PRESTAMO
  detallesPrestamo: DprestamoResponse[] = [];

  // DAR DE BAJA PRESTAMO
  prestamoAccion: MprestamoResponse | null = null;
  mostrarConfirmacion: boolean = false;
  procesandoBaja: boolean = false;

  // COMPROBANTE DE PRESTAMO
  mostrarComprobante: boolean = false;
  prestamoComprobante: MprestamoResponse | null = null;
  detallesComprobante: DprestamoResponse[] = [];

  // ERRORES DEL BACKEND
  mensajeError: string = '';

  // FILTROS PRESTAMOS
  filtroFechaInicio: string = '';
  filtroFechaFin: string = '';
  filtroEstudiante: string = '';
  busquedaEstudiante: string = '';

  estadoPrestamoSeleccionado: 'ACTIVOS' | 'BAJAS' | 'TODOS' = 'ACTIVOS';

  // PAGINACION PRESTAMOS (15 elementos por página)
  paginaPrestamoActual: number = 1;
  prestamosPorPagina: number = 15;

  constructor(
    private mprestamoService: MprestamoService,
    private dprestamoService: DprestamoService
  ) {}

  // INICIO
  ngOnInit(): void {
    this.cargarPrestamos();
  }

  // CARGAR PRESTAMOS
  cargarPrestamos(codpSeleccionar?: number): void {
    this.mprestamoService.listarMprestamosDto().subscribe({
      next: (datos) => {
        this.prestamos = datos.sort((a, b) => b.codp - a.codp);

        if (codpSeleccionar !== undefined) {
          const encontrado = this.prestamos.find(p => p.codp === codpSeleccionar) ?? null;
          this.prestamoSeleccionado = encontrado;

          if (encontrado) {
            this.cargarDetallesPrestamo(encontrado.codp);
          } else {
            this.detallesPrestamo = [];
          }
        } else if (
          this.prestamoSeleccionado &&
          !this.prestamosFiltrados.some(p => p.codp === this.prestamoSeleccionado?.codp)
        ) {
          this.prestamoSeleccionado = null;
          this.detallesPrestamo = [];
        }

        if (
          this.paginaPrestamoActual > this.totalPaginasPrestamos &&
          this.totalPaginasPrestamos > 0
        ) {
          this.paginaPrestamoActual = this.totalPaginasPrestamos;
        }
      },
      error: (error) => {
        console.error('Error al cargar préstamos:', error);
      }
    });
  }

  // SELECCIONAR PRESTAMO
  seleccionarPrestamo(prestamo: MprestamoResponse): void {
    this.prestamoSeleccionado = prestamo;
    this.cargarDetallesPrestamo(prestamo.codp);
  }

  // CARGAR DETALLES DEL PRESTAMO
  cargarDetallesPrestamo(codp: number): void {
    this.dprestamoService
      .listarDprestamosPorCodp(codp)
      .subscribe({
        next: (datos) => {
          this.detallesPrestamo = datos;
        },
        error: (error) => {
          console.error('Error al cargar detalle de préstamo:', error);
        }
      });
  }

  // CAMBIO FILTRO PRESTAMOS
  cambiarFiltroPrestamo(): void {
    this.paginaPrestamoActual = 1;

    if (
      this.prestamoSeleccionado &&
      !this.prestamosFiltrados.some(p => p.codp === this.prestamoSeleccionado?.codp)
    ) {
      this.prestamoSeleccionado = null;
      this.detallesPrestamo = [];
    }
  }

  // FILTRAR PRESTAMOS
  get prestamosFiltrados(): MprestamoResponse[] {
    const textoEstudiante = this.busquedaEstudiante.toLowerCase();

    return this.prestamos.filter(prestamo => {
      const nombreCompleto = this.obtenerNombreCompleto(prestamo).toLowerCase();

      const coincideEstudiante =
        textoEstudiante === '' ||
        nombreCompleto.includes(textoEstudiante);

      const coincideFechaInicio =
        this.filtroFechaInicio === '' ||
        prestamo.fecha >= this.filtroFechaInicio;

      const coincideFechaFin =
        this.filtroFechaFin === '' ||
        prestamo.fecha <= this.filtroFechaFin;

      const coincideEstado =
        this.estadoPrestamoSeleccionado === 'TODOS' ||
        (this.estadoPrestamoSeleccionado === 'ACTIVOS' && prestamo.estado === 1) ||
        (this.estadoPrestamoSeleccionado === 'BAJAS' && prestamo.estado === 0);

      return (
        coincideEstudiante &&
        coincideFechaInicio &&
        coincideFechaFin &&
        coincideEstado
      );
    });
  }

  // OBTENER NOMBRE COMPLETO
  obtenerNombreCompleto(prestamo: MprestamoResponse): string {
    return `${prestamo.nombre ?? ''} ${prestamo.ap ?? ''} ${prestamo.am ?? ''}`
      .replace(/\s+/g, ' ')
      .trim();
  }

  // OBTENER TIPO DE PRESTAMO
  obtenerTipoPrestamo(tipopres: number): string {
    return tipopres === 1
      ? 'En Sala'
      : tipopres === 2
        ? 'Domicilio'
        : `Tipo ${tipopres}`;
  }

  // NUEVO PRESTAMO
  abrirNuevoPrestamo(): void {
    this.mostrarNuevoPrestamo = true;
  }

  // PRESTAMOS PAGINADOS
  get prestamosPaginados(): MprestamoResponse[] {
    const inicio = (this.paginaPrestamoActual - 1) * this.prestamosPorPagina;
    return this.prestamosFiltrados.slice(inicio, inicio + this.prestamosPorPagina);
  }

  // TOTAL PAGINAS PRESTAMOS
  get totalPaginasPrestamos(): number {
    return Math.ceil(this.prestamosFiltrados.length / this.prestamosPorPagina);
  }

  // PAGINAS PRESTAMOS
  get paginasPrestamos(): number[] {
    return Array.from({ length: this.totalPaginasPrestamos }, (_, i) => i + 1);
  }

  // PAGINA ANTERIOR PRESTAMOS
  paginaAnteriorPrestamos(): void {
    if (this.paginaPrestamoActual > 1) {
      this.paginaPrestamoActual--;
    }
  }

  // PAGINA SIGUIENTE PRESTAMOS
  paginaSiguientePrestamos(): void {
    if (this.paginaPrestamoActual < this.totalPaginasPrestamos) {
      this.paginaPrestamoActual++;
    }
  }

  // IR PAGINA PRESTAMOS
  irPaginaPrestamos(pagina: number): void {
    this.paginaPrestamoActual = pagina;
  }

  // SOLICITAR DAR DE BAJA
  solicitarDesactivar(prestamo: MprestamoResponse): void {
    this.mensajeError = '';
    this.prestamoAccion = prestamo;
    this.mostrarConfirmacion = true;
  }

  // CONFIRMAR DAR DE BAJA
  confirmarAccion(): void {
    if (!this.prestamoAccion || this.procesandoBaja) {
      return;
    }

    this.procesandoBaja = true;
    const codp = this.prestamoAccion.codp;

    this.mprestamoService.darBajaPrestamo(codp).subscribe({
      next: () => {
        this.procesandoBaja = false;

        if (this.prestamoSeleccionado?.codp === codp) {
          this.prestamoSeleccionado = {
            ...this.prestamoSeleccionado,
            estado: 0
          };
          this.cargarDetallesPrestamo(codp);
        }

        this.cargarPrestamos();
        this.cerrarConfirmacion();
      },
      error: (error) => {
        this.procesandoBaja = false;
        this.cerrarConfirmacion();

        this.mensajeError =
          error?.error?.estado ??
          error?.error?.message ??
          (typeof error?.error === 'string'
            ? error.error
            : 'Error al dar de baja el préstamo.');
      }
    });
  }

  // CERRAR CONFIRMACION
  cerrarConfirmacion(): void {
    this.mostrarConfirmacion = false;
    this.prestamoAccion = null;
  }

  // VER COMPROBANTE
  verComprobante(prestamo: MprestamoResponse): void {
    this.prestamoComprobante = prestamo;
    this.detallesComprobante = [];
    this.mostrarComprobante = true;

    this.dprestamoService
      .listarDprestamosPorCodp(prestamo.codp)
      .subscribe({
        next: (datos) => {
          this.detallesComprobante = datos;
        },
        error: (error) => {
          console.error('Error al cargar comprobante:', error);
        }
      });
  }

  // CERRAR COMPROBANTE
  cerrarComprobante(): void {
    this.mostrarComprobante = false;
    this.prestamoComprobante = null;
    this.detallesComprobante = [];
  }

  // IMPRIMIR COMPROBANTE
  imprimirComprobante(): void {
    window.print();
  }

  // BUSCAR ESTUDIANTE
  buscarEstudiante(): void {
    this.busquedaEstudiante = this.filtroEstudiante.trim();
    this.paginaPrestamoActual = 1;

    if (
      this.prestamoSeleccionado &&
      !this.prestamosFiltrados.some(p => p.codp === this.prestamoSeleccionado?.codp)
    ) {
      this.prestamoSeleccionado = null;
      this.detallesPrestamo = [];
    }
  }

  cerrarNuevoPrestamo(): void {
    this.mostrarNuevoPrestamo = false;
  }

  prestamoCreado(codp?: number): void {
    this.paginaPrestamoActual = 1;
    this.cargarPrestamos(codp);
    this.mensajeDeGuardado = true;
  }

  cerrarMensajeDeGuardado(): void {
    this.mensajeDeGuardado = false;
  }
}