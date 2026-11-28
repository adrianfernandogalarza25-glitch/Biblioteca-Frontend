import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Tipos } from '../../models/tipos';
import { TiposService } from '../../services/tipos.service';

import { NuevoTipoComponent } from './child-components/nuevo-tipo/nuevo-tipo.component';
import { EditarTipoComponent } from './child-components/editar-tipo/editar-tipo.component';

@Component({
  selector: 'app-tipos',
  standalone: true,
  imports: [
    FormsModule,
    NuevoTipoComponent,
    EditarTipoComponent
  ],
  templateUrl: './tipos.component.html'
})
export class TiposComponent implements OnInit {

  // TIPOS
  tipos: Tipos[] = [];

  // FILTROS
  filtroNombre: string = '';
  busquedaNombre: string = '';
  estadoSeleccionado: string = 'ACTIVOS';

  // NUEVO TIPO
  mostrarNuevoTipo: boolean = false;

  // EDITAR TIPO
  tipoEditar: Tipos | null = null;
  mostrarEditar: boolean = false;

  // ACTIVAR / DESACTIVAR
  tipoSeleccionado: Tipos | null = null;

  accionSeleccionada:
    'activar' | 'desactivar' | null = null;

  mostrarConfirmacion: boolean = false;

  // PAGINACION
  paginaActual: number = 1;
  tiposPorPagina: number = 4;

  constructor(
    private tiposService: TiposService
  ) {}

  // INICIO
  ngOnInit(): void {
    this.cargarTipos();
  }

  // CARGAR TIPOS
  cargarTipos(): void {
    this.tiposService
      .listarTipos()
      .subscribe({
        next: (datos) => {
          this.tipos = datos;
        },

        error: (error) => {
          console.error(
            'Error al cargar tipos:',
            error
          );
        }
      });
  }

  // FILTROS
  get tiposFiltrados(): Tipos[] {
    return this.tipos.filter(tipo => {

      const textoBusqueda =
        this.busquedaNombre.toLowerCase();

      const coincideNombre =
        tipo.nombre
          .toLowerCase()
          .includes(textoBusqueda);

      const coincideEstado =
        this.estadoSeleccionado === 'TODOS' ||
        (
          this.estadoSeleccionado === 'ACTIVOS' &&
          tipo.estado === 1
        ) ||
        (
          this.estadoSeleccionado === 'BAJAS' &&
          tipo.estado === 0
        );

      return (
        coincideNombre &&
        coincideEstado
      );
    });
  }

  // NUEVO TIPO
  abrirNuevoTipo(): void {
    this.mostrarNuevoTipo = true;
  }

  cerrarNuevoTipo(): void {
    this.mostrarNuevoTipo = false;
  }

  // EDITAR TIPO
  editarTipo(
    tipo: Tipos
  ): void {
    this.tipoEditar = tipo;
    this.mostrarEditar = true;
  }

  cerrarEditar(): void {
    this.mostrarEditar = false;
    this.tipoEditar = null;
  }

  // ACTIVAR
  solicitarActivar(
    tipo: Tipos
  ): void {
    this.tipoSeleccionado = tipo;
    this.accionSeleccionada = 'activar';
    this.mostrarConfirmacion = true;
  }

  // DESACTIVAR
  solicitarDesactivar(
    tipo: Tipos
  ): void {
    this.tipoSeleccionado = tipo;
    this.accionSeleccionada = 'desactivar';
    this.mostrarConfirmacion = true;
  }

  // CONFIRMAR ACCION
  confirmarAccion(): void {

    if (!this.tipoSeleccionado) {
      return;
    }

    if (!this.accionSeleccionada) {
      return;
    }

    if (
      this.tipoSeleccionado.codtipo ===
      undefined
    ) {
      return;
    }

    const nuevoEstado =
      this.accionSeleccionada === 'activar'
        ? 1
        : 0;

    const tipoActualizado: Tipos = {
      nombre:
        this.tipoSeleccionado.nombre,

      estado: nuevoEstado,

      sw:
        this.tipoSeleccionado.sw
    };

    this.tiposService
      .actualizarTipo(
        this.tipoSeleccionado.codtipo,
        tipoActualizado
      )
      .subscribe({
        next: () => {
          this.cargarTipos();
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
    this.tipoSeleccionado = null;
    this.accionSeleccionada = null;
  }

  // TIPOS PAGINADOS
  get tiposPaginados(): Tipos[] {

    const inicio =
      (this.paginaActual - 1) *
      this.tiposPorPagina;

    const fin =
      inicio +
      this.tiposPorPagina;

    return this.tiposFiltrados.slice(
      inicio,
      fin
    );
  }

  // TOTAL PAGINAS
  get totalPaginas(): number {
    return Math.ceil(
      this.tiposFiltrados.length /
      this.tiposPorPagina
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