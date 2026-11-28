import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Autores } from '../../models/autores';
import { AutoresService } from '../../services/autores.service';

import { NuevoAutorComponent } from './child-components/nuevo-autor/nuevo-autor.component';
import { EditarAutorComponent } from './child-components/editar-autor/editar-autor.component';
import { DetalleAutorComponent } from './child-components/detalle-autor/detalle-autor.component';

@Component({
  selector: 'app-autores',
  standalone: true,
  imports: [
    FormsModule,
    NuevoAutorComponent,
    EditarAutorComponent,
    DetalleAutorComponent
  ],
  templateUrl: './autores.component.html'
})
export class AutoresComponent implements OnInit {

  // AUTORES
  autores: Autores[] = [];

  // FILTROS
  filtroNombre: string = '';
  busquedaNombre: string = '';
  estadoSeleccionado: string = 'ACTIVOS';

  // ACTIVAR / DESACTIVAR
  autorSeleccionado: Autores | null = null;
  accionSeleccionada: 'activar' | 'desactivar' | null = null;
  mostrarConfirmacion: boolean = false;

  // NUEVO AUTOR
  mostrarNuevoAutor: boolean = false;

  // EDITAR AUTOR
  autorEditar: Autores | null = null;
  mostrarEditar: boolean = false;

  // DETALLE AUTOR
  autorDetalle: Autores | null = null;
  mostrarDetalle: boolean = false;

  // PAGINACION
  paginaActual: number = 1;
  autoresPorPagina: number = 4;

  constructor(
    private autoresService: AutoresService
  ) {}

  // INICIO
  ngOnInit(): void {
    this.cargarAutores();
  }

  // LISTAR AUTORES
  cargarAutores(): void {
    this.autoresService
      .listarAutores()
      .subscribe({
        next: (datos) => {
          this.autores = datos;

          if (
            this.paginaActual > this.totalPaginas &&
            this.totalPaginas > 0
          ) {
            this.paginaActual = this.totalPaginas;
          }
        },

        error: (error) => {
          console.error(
            'Error al cargar autores:',
            error
          );
        }
      });
  }

  // FILTROS
  get autoresFiltrados(): Autores[] {
    const textoBusqueda =
      this.busquedaNombre
        .toLowerCase()
        .replace(/\s+/g, ' ');

    return this.autores.filter(autor => {
      const apellidosNombres = [
        autor.ap,
        autor.am,
        autor.nombre
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      const nombresApellidos = [
        autor.nombre,
        autor.ap,
        autor.am
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      const coincideNombre =
        apellidosNombres.includes(textoBusqueda) ||
        nombresApellidos.includes(textoBusqueda);

      const coincideEstado =
        this.estadoSeleccionado === 'TODOS' ||
        (
          this.estadoSeleccionado === 'ACTIVOS' &&
          autor.estado === 1
        ) ||
        (
          this.estadoSeleccionado === 'BAJAS' &&
          autor.estado === 0
        );

      return (
        coincideNombre &&
        coincideEstado
      );
    });
  }

  // ACTIVAR / DESACTIVAR
  solicitarActivar(autor: Autores): void {
    this.autorSeleccionado = autor;
    this.accionSeleccionada = 'activar';
    this.mostrarConfirmacion = true;
  }

  solicitarDesactivar(autor: Autores): void {
    this.autorSeleccionado = autor;
    this.accionSeleccionada = 'desactivar';
    this.mostrarConfirmacion = true;
  }

  confirmarAccion(): void {
    if (
      !this.autorSeleccionado ||
      !this.accionSeleccionada ||
      this.autorSeleccionado.coda === undefined
    ) {
      return;
    }

    const nuevoEstado =
      this.accionSeleccionada === 'activar'
        ? 1
        : 0;

    const autorActualizado: Autores = {
      nombre: this.autorSeleccionado.nombre,
      ap: this.autorSeleccionado.ap,
      am: this.autorSeleccionado.am,
      genero: this.autorSeleccionado.genero,
      estado: nuevoEstado
    };

    this.autoresService
      .actualizarAutor(
        this.autorSeleccionado.coda,
        autorActualizado
      )
      .subscribe({
        next: () => {
          this.cargarAutores();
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

  cerrarConfirmacion(): void {
    this.mostrarConfirmacion = false;
    this.autorSeleccionado = null;
    this.accionSeleccionada = null;
  }

  // NUEVO AUTOR
  abrirNuevoAutor(): void {
    this.mostrarNuevoAutor = true;
  }

  cerrarNuevoAutor(): void {
    this.mostrarNuevoAutor = false;
  }

  // EDITAR AUTOR
  editarAutor(autor: Autores): void {
    this.autorEditar = autor;
    this.mostrarEditar = true;
  }

  cerrarEditar(): void {
    this.mostrarEditar = false;
    this.autorEditar = null;
  }

  // DETALLE AUTOR
  verAutor(autor: Autores): void {
    this.autorDetalle = autor;
    this.mostrarDetalle = true;
  }

  cerrarDetalle(): void {
    this.mostrarDetalle = false;
    this.autorDetalle = null;
  }

  // PAGINACION
  get autoresPaginados(): Autores[] {
    const inicio =
      (this.paginaActual - 1) *
      this.autoresPorPagina;

    const fin =
      inicio +
      this.autoresPorPagina;

    return this.autoresFiltrados.slice(
      inicio,
      fin
    );
  }

  get totalPaginas(): number {
    return Math.ceil(
      this.autoresFiltrados.length /
      this.autoresPorPagina
    );
  }

  paginaAnterior(): void {
    if (this.paginaActual > 1) {
      this.paginaActual--;
    }
  }

  paginaSiguiente(): void {
    if (
      this.paginaActual <
      this.totalPaginas
    ) {
      this.paginaActual++;
    }
  }

  get paginas(): number[] {
    return Array.from(
      { length: this.totalPaginas },
      (_, i) => i + 1
    );
  }

  irPagina(pagina: number): void {
    this.paginaActual = pagina;
  }
}