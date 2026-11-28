import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Areas } from '../../models/areas';
import { AreasService } from '../../services/areas.service';

import { NuevaAreaComponent } from './child-components/nueva-area/nueva-area.component';
import { EditarAreaComponent } from './child-components/editar-area/editar-area.component';

@Component({
  selector: 'app-areas',
  standalone: true,
  imports: [FormsModule,NuevaAreaComponent,EditarAreaComponent],
  templateUrl: './areas.component.html'
})
export class AreasComponent implements OnInit {

  // AREAS
  areas: Areas[] = [];

  // FILTROS
  filtroNombre: string = '';
  busquedaNombre: string = '';
  estadoSeleccionado: string = 'ACTIVOS';

  // ACTIVAR / DESACTIVAR
  areaSeleccionada: Areas | null = null;
  accionSeleccionada: 'activar' | 'desactivar' | null = null;
  mostrarConfirmacion: boolean = false;

  // NUEVA AREA
  mostrarNuevaArea: boolean = false;

  // EDITAR AREA
  areaEditar: Areas | null = null;
  mostrarEditar: boolean = false;

  // PAGINACION
  paginaActual: number = 1;
  areasPorPagina: number = 4;

  constructor(
    private areasService: AreasService
  ) {}

  // INICIO
  ngOnInit(): void {
    this.cargarAreas();
  }

  // CARGAR AREAS
  cargarAreas(): void {
    this.areasService
      .listarAreas()
      .subscribe({
        next: (datos) => {
          this.areas = datos;
        },

        error: (error) => {
          console.error(
            'Error al cargar áreas:',
            error
          );
        }
      });
  }

  // FILTROS
  get areasFiltradas(): Areas[] {
    return this.areas.filter(area => {

      const textoBusqueda =
        this.busquedaNombre.toLowerCase();

      const coincideNombre =
        area.nombre
          .toLowerCase()
          .includes(textoBusqueda);

      const coincideEstado =
        this.estadoSeleccionado === 'TODOS' ||
        (
          this.estadoSeleccionado === 'ACTIVOS' &&
          area.estado === 1
        ) ||
        (
          this.estadoSeleccionado === 'BAJAS' &&
          area.estado === 0
        );

      return (
        coincideNombre &&
        coincideEstado
      );
    });
  }

  // ACTIVAR
  solicitarActivar(
    area: Areas
  ): void {
    this.areaSeleccionada = area;
    this.accionSeleccionada = 'activar';
    this.mostrarConfirmacion = true;
  }

  // DESACTIVAR
  solicitarDesactivar(
    area: Areas
  ): void {
    this.areaSeleccionada = area;
    this.accionSeleccionada = 'desactivar';
    this.mostrarConfirmacion = true;
  }

  // CONFIRMAR ACCION
  confirmarAccion(): void {

    if (!this.areaSeleccionada) {
      return;
    }

    if (!this.accionSeleccionada) {
      return;
    }

    if (
      this.areaSeleccionada.coda ===
      undefined
    ) {
      return;
    }

    const nuevoEstado =
      this.accionSeleccionada === 'activar'
        ? 1
        : 0;

    const areaActualizada: Areas = {
      nombre:
        this.areaSeleccionada.nombre,

      estado:
        nuevoEstado
    };

    this.areasService
      .actualizarArea(
        this.areaSeleccionada.coda,
        areaActualizada
      )
      .subscribe({

        next: () => {
          this.cargarAreas();
          this.cerrarConfirmacion();
        },

        error: (error) => {
          console.error(
            'Error al actualizar estado:',
            error
          );
        }

      });
  }

  // CERRAR CONFIRMACION
  cerrarConfirmacion(): void {
    this.mostrarConfirmacion = false;
    this.areaSeleccionada = null;
    this.accionSeleccionada = null;
  }

  // NUEVA AREA
  abrirNuevaArea(): void {
    this.mostrarNuevaArea = true;
  }

  cerrarNuevaArea(): void {
    this.mostrarNuevaArea = false;
  }

  // EDITAR AREA
  editarArea(
    area: Areas
  ): void {
    this.areaEditar = area;
    this.mostrarEditar = true;
  }

  cerrarEditar(): void {
    this.mostrarEditar = false;
    this.areaEditar = null;
  }

  // AREAS PAGINADAS
  get areasPaginadas(): Areas[] {

    const inicio =
      (this.paginaActual - 1) *
      this.areasPorPagina;

    const fin =
      inicio +
      this.areasPorPagina;

    return this.areasFiltradas.slice(
      inicio,
      fin
    );
  }

  // TOTAL PAGINAS
  get totalPaginas(): number {
    return Math.ceil(
      this.areasFiltradas.length /
      this.areasPorPagina
    );
  }

  // PAGINA ANTERIOR
  paginaAnterior(): void {
    if (this.paginaActual > 1) {
      this.paginaActual--;
    }
  }

  // PAGINA SIGUIENTE
  paginaSiguiente(): void {
    if (
      this.paginaActual <
      this.totalPaginas
    ) {
      this.paginaActual++;
    }
  }

  // PAGINAS
  get paginas(): number[] {
    return Array.from(
      { length: this.totalPaginas },
      (_, i) => i + 1
    );
  }

  // IR A PAGINA
  irPagina(
    pagina: number
  ): void {
    this.paginaActual = pagina;
  }
}