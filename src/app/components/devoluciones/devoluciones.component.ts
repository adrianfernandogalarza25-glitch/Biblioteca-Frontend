import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';

import { CrearDevolucion } from '../../models/crear-devolucion';
import { MprestamoResponse } from '../../models/mprestamo-response';
import { DprestamoResponse } from '../../models/dprestamo-response';
import { MprestamoService } from '../../services/mprestamo.service';
import { DprestamoService } from '../../services/dprestamo.service';
import { MdevolService } from '../../services/mdevol.service';

@Component({
  selector: 'app-devoluciones',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './devoluciones.component.html'
})
export class DevolucionesComponent implements OnInit {

  // LISTAS
  prestamos: MprestamoResponse[] = [];
  prestamosFiltrados: MprestamoResponse[] = [];
  detallesPorPrestamo: { [codp: number]: DprestamoResponse[] } = {};

  // FILTROS
  fechaInicio: string = '';
  fechaFin: string = '';
  filtroEstudiante: string = '';
  filtroNroPrestamo: string = '';
  filtroEstadoDevolucion: 'PRESTADOS' | 'DEVUELTOS' = 'PRESTADOS';
  busquedaEstudiante: string = '';
  busquedaNroPrestamo: string = '';

  // SELECCION MAESTRO - DETALLE
  prestamoSeleccionado: MprestamoResponse | null = null;
  detallesPrestamo: DprestamoResponse[] = [];
  codinvSeleccionados: number[] = [];

  // PAGINACION
  paginaActual: number = 1;
  itemsPorPagina: number = 2;

  // ERRORES DEL BACKEND
  errorCodp: string = '';
  errorEjemplares: string = '';
  mensajeError: string = '';

  // MODALES Y ESTADO
  mostrarConfirmacion: boolean = false;
  mensajeDeGuardado: boolean = false;
  guardando: boolean = false;

  constructor(
    private mprestamoService: MprestamoService,
    private dprestamoService: DprestamoService,
    private mdevolService: MdevolService
  ) {}

  ngOnInit(): void {
    this.cargarPrestamos();
  }

  // CARGAR PRESTAMOS Y TODOS SUS DETALLES EN 2 PETICIONES
  cargarPrestamos(): void {
    forkJoin({
      prestamos: this.mprestamoService.listarMprestamosDto(),
      detalles: this.dprestamoService.listarDprestamosDto()
    }).subscribe({
      next: ({ prestamos, detalles }) => {
        this.prestamos = [...prestamos].sort((a, b) => b.codp - a.codp);

        const agrupados: { [codp: number]: DprestamoResponse[] } = {};
        for (const det of detalles) {
          if (!agrupados[det.codp]) {
            agrupados[det.codp] = [];
          }
          agrupados[det.codp].push(det);
        }
        this.detallesPorPrestamo = agrupados;

        const codpActual = this.prestamoSeleccionado?.codp;
        this.filtrarPrestamos();

        if (codpActual !== undefined) {
          const actualizado = this.prestamosFiltrados.find(p => p.codp === codpActual);
          if (actualizado) {
            this.seleccionarPrestamo(actualizado);
          } else {
            this.prestamoSeleccionado = null;
            this.detallesPrestamo = [];
            this.codinvSeleccionados = [];
          }
        }
      },
      error: (error) => {
        console.error('Error al cargar préstamos y detalles:', error);
      }
    });
  }

  // FILTRAR PRESTAMOS
  filtrarPrestamos(): void {
    const textoEstudiante = this.busquedaEstudiante.toLowerCase();
    const nroPrestamo = this.busquedaNroPrestamo;

    this.prestamosFiltrados = this.prestamos.filter(prestamo => {
      // Solo préstamos activos
      if (prestamo.estado !== 1) {
        return false;
      }

      // [1] Fecha Inicio
      if (this.fechaInicio && String(prestamo.fini) < this.fechaInicio) {
        return false;
      }

      // [2] Fecha Fin
      if (this.fechaFin && String(prestamo.ffin) > this.fechaFin) {
        return false;
      }

      // [3] Estudiante
      if (textoEstudiante) {
        const nombreCompleto = this.obtenerNombreEstudiante(prestamo).toLowerCase();
        if (!nombreCompleto.includes(textoEstudiante)) {
          return false;
        }
      }

      // [5] Nro. Préstamo
      if (nroPrestamo && String(prestamo.codp) !== nroPrestamo) {
        return false;
      }

      // [4] Prestados vs Devueltos
      const detalles = this.detallesPorPrestamo[prestamo.codp] ?? [];
      const tienePendientes = detalles.some(det => det.estado === 1);

      if (this.filtroEstadoDevolucion === 'PRESTADOS') {
        return tienePendientes;
      } else {
        return detalles.length > 0 && !tienePendientes;
      }
    });

    this.paginaActual = 1;

    if (
      this.prestamoSeleccionado &&
      !this.prestamosFiltrados.some(p => p.codp === this.prestamoSeleccionado?.codp)
    ) {
      this.prestamoSeleccionado = null;
      this.detallesPrestamo = [];
      this.codinvSeleccionados = [];
    }
  }

  // SELECCIONAR PRESTAMO
  seleccionarPrestamo(prestamo: MprestamoResponse): void {
    this.limpiarError();
    this.prestamoSeleccionado = prestamo;
    this.codinvSeleccionados = [];
    this.detallesPrestamo = this.detallesPorPrestamo[prestamo.codp] ?? [];
  }

  // VERIFICAR SI ESTA MARCADO PARA DEVOLVER
  estaMarcadoParaDevolver(codinv: number): boolean {
    return this.codinvSeleccionados.includes(codinv);
  }

  // MARCAR O DESMARCAR EJEMPLAR
  toggleEjemplar(codinv: number, event: Event): void {
    this.limpiarError();
    const checked = (event.target as HTMLInputElement).checked;

    if (checked) {
      if (!this.codinvSeleccionados.includes(codinv)) {
        this.codinvSeleccionados.push(codinv);
      }
    } else {
      this.codinvSeleccionados = this.codinvSeleccionados.filter(id => id !== codinv);
    }
  }

  // MARCAR O DESMARCAR TODOS LOS PENDIENTES DEL PRESTAMO
  get pendientesDetalle(): DprestamoResponse[] {
    return this.detallesPrestamo.filter(d => d.estado === 1);
  }

  get todosPendientesMarcados(): boolean {
    return (
      this.pendientesDetalle.length > 0 &&
      this.pendientesDetalle.every(d => this.codinvSeleccionados.includes(d.codinv))
    );
  }

  toggleTodosPendientes(event: Event): void {
    this.limpiarError();
    const checked = (event.target as HTMLInputElement).checked;
    this.codinvSeleccionados = checked
      ? this.pendientesDetalle.map(d => d.codinv)
      : [];
  }

  // SOLICITAR GUARDAR DEVOLUCION
  guardarDevolucion(): void {
    if (this.guardando || this.mostrarConfirmacion) {
      return;
    }

    this.limpiarError();
    this.mostrarConfirmacion = true;
  }

  // CONFIRMAR DEVOLUCION AL BACKEND
  confirmarGuardarDevolucion(): void {
    if (this.guardando) {
      return;
    }

    this.guardando = true;

    const nuevaDevolucion: CrearDevolucion = {
      codp: this.prestamoSeleccionado ? Number(this.prestamoSeleccionado.codp) : null,
      ejemplares: this.codinvSeleccionados
    };

    this.mdevolService
      .registrarDevolucion(nuevaDevolucion)
      .subscribe({
        next: () => {
          this.guardando = false;
          this.mostrarConfirmacion = false;
          this.codinvSeleccionados = [];
          this.mensajeDeGuardado = true;

          this.cargarPrestamos();
        },
        error: (error) => {
          this.guardando = false;
          this.mostrarConfirmacion = false;

          console.error('Error al registrar devolución:', error);

          const erroresBackend =
            error?.error?.errores ?? error?.error ?? {};

          this.errorCodp = erroresBackend?.codp ?? '';
          this.errorEjemplares = erroresBackend?.ejemplares ?? '';

          if (!this.errorCodp && !this.errorEjemplares) {
            this.mensajeError =
              error?.error?.message ??
              (typeof error?.error === 'string' ? error.error : null) ??
              'No se pudo registrar la devolución.';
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

  // CERRAR MENSAJE EXITO
  cerrarMensajeDeGuardado(): void {
    this.mensajeDeGuardado = false;
  }

  // LIMPIAR ERRORES
  limpiarError(): void {
    this.errorCodp = '';
    this.errorEjemplares = '';
    this.mensajeError = '';
  }

  // NOMBRE ESTUDIANTE DESDE MprestamoResponse
  obtenerNombreEstudiante(prestamo: MprestamoResponse): string {
    return `${prestamo?.nombre ?? ''} ${prestamo?.ap ?? ''} ${prestamo?.am ?? ''}`
      .replace(/\s+/g, ' ')
      .trim();
  }

  // PAGINACION
  get prestamosPaginados(): MprestamoResponse[] {
    const inicio = (this.paginaActual - 1) * this.itemsPorPagina;
    return this.prestamosFiltrados.slice(inicio, inicio + this.itemsPorPagina);
  }

  get totalPaginas(): number {
    return Math.ceil(this.prestamosFiltrados.length / this.itemsPorPagina);
  }

  get paginas(): number[] {
    return Array.from({ length: this.totalPaginas }, (_, i) => i + 1);
  }

  cambiarPagina(pagina: number): void {
    if (pagina >= 1 && pagina <= this.totalPaginas) {
      this.paginaActual = pagina;
    }
  }
  // Método para ejecutar al presionar Enter:
  buscarPrestamos(): void {
    this.busquedaEstudiante = this.filtroEstudiante.trim();
    this.busquedaNroPrestamo = String(this.filtroNroPrestamo ?? '').trim();
    this.filtrarPrestamos();
  }
}