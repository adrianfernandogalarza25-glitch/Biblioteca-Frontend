import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Editoriales } from '../../models/editoriales';
import { EditorialesService } from '../../services/editoriales.service';

import { NuevaEditorialComponent } from './child-components/nueva-editorial/nueva-editorial.component';
import { EditarEditorialComponent } from './child-components/editar-editorial/editar-editorial.component';

@Component({
  selector: 'app-editoriales',
  standalone: true,
  imports: [
    FormsModule,
    NuevaEditorialComponent,
    EditarEditorialComponent
  ],
  templateUrl: './editoriales.component.html'
})
export class EditorialesComponent implements OnInit {

  // EDITORIALES
  editoriales: Editoriales[] = [];

  // FILTROS
  filtroNombre: string = '';
  busquedaNombre: string = '';
  estadoSeleccionado: string = 'ACTIVOS';

  // ACTIVAR / DESACTIVAR
  editorialSeleccionada: Editoriales | null = null;
  accionSeleccionada: 'activar' | 'desactivar' | null = null;
  mostrarConfirmacion: boolean = false;

  // NUEVA EDITORIAL
  mostrarNuevaEditorial: boolean = false;

  // EDITAR EDITORIAL
  editorialEditar: Editoriales | null = null;
  mostrarEditar: boolean = false;

  // PAGINACION
  paginaActual: number = 1;
  editorialesPorPagina: number = 4;

  constructor(
    private editorialesService: EditorialesService
  ) {}

  // INICIO
  ngOnInit(): void {
    this.cargarEditoriales();
  }

  // CARGAR EDITORIALES
  cargarEditoriales(): void {
    this.editorialesService
      .listarEditoriales()
      .subscribe({
        next: (datos) => {
          this.editoriales = datos;
        },

        error: (error) => {
          console.error(
            'Error al cargar editoriales:',
            error
          );
        }
      });
  }

  // FILTROS
  get editorialesFiltradas(): Editoriales[] {
    return this.editoriales.filter(
      editorial => {

        const textoBusqueda =
          this.busquedaNombre.toLowerCase();

        const coincideNombre =
          editorial.nombre
            .toLowerCase()
            .includes(textoBusqueda);

        const coincideEstado =
          this.estadoSeleccionado === 'TODOS' ||
          (
            this.estadoSeleccionado === 'ACTIVOS' &&
            editorial.estado === 1
          ) ||
          (
            this.estadoSeleccionado === 'BAJAS' &&
            editorial.estado === 0
          );

        return (
          coincideNombre &&
          coincideEstado
        );
      }
    );
  }

  // ACTIVAR
  solicitarActivar(editorial: Editoriales): void {
    this.editorialSeleccionada =
      editorial;

    this.accionSeleccionada =
      'activar';

    this.mostrarConfirmacion =
      true;
  }

  // DESACTIVAR
  solicitarDesactivar(editorial: Editoriales): void {
    this.editorialSeleccionada =
      editorial;

    this.accionSeleccionada =
      'desactivar';

    this.mostrarConfirmacion =
      true;
  }

  // CONFIRMAR ACCION
  confirmarAccion(): void {

    if (!this.editorialSeleccionada) {
      return;
    }

    if (!this.accionSeleccionada) {
      return;
    }

    if (
      this.editorialSeleccionada.code ===
      undefined
    ) {
      return;
    }

    const nuevoEstado =
      this.accionSeleccionada === 'activar'
        ? 1
        : 0;

    const editorialActualizada:
      Editoriales = {

        nombre:
          this.editorialSeleccionada.nombre,

        estado:
          nuevoEstado
      };

    this.editorialesService
      .actualizarEditorial(
        this.editorialSeleccionada.code,
        editorialActualizada
      )
      .subscribe({
        next: () => {
          this.cargarEditoriales();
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
    this.editorialSeleccionada = null;
    this.accionSeleccionada = null;
  }

  // NUEVA EDITORIAL
  abrirNuevaEditorial(): void {
    this.mostrarNuevaEditorial = true;
  }

  cerrarNuevaEditorial(): void {
    this.mostrarNuevaEditorial = false;
  }

  // EDITAR EDITORIAL
  editarEditorial(editorial: Editoriales): void {
    this.editorialEditar = editorial;
    this.mostrarEditar = true;
  }

  cerrarEditar(): void {
    this.mostrarEditar = false;
    this.editorialEditar = null;
  }

  // EDITORIALES PAGINADAS
  get editorialesPaginadas(): Editoriales[] {

    const inicio =
      (this.paginaActual - 1) *
      this.editorialesPorPagina;

    const fin =
      inicio +
      this.editorialesPorPagina;

    return this.editorialesFiltradas.slice(
      inicio,
      fin
    );
  }

  // TOTAL PAGINAS
  get totalPaginas(): number {
    return Math.ceil(
      this.editorialesFiltradas.length /
      this.editorialesPorPagina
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
  irPagina(pagina: number): void {
    this.paginaActual = pagina;
  }
}