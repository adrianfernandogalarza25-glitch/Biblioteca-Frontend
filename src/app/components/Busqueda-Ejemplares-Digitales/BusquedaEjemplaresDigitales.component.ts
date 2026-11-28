import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { EjemplarDigital } from '../../models/ejemplar-digital';
import { Areas } from '../../models/areas';
import { Editoriales } from '../../models/editoriales';
import { Tipos } from '../../models/tipos';

import { TextosService } from '../../services/textos.service';
import { AreasService } from '../../services/areas.service';
import { EditorialesService } from '../../services/editoriales.service';
import { TiposService } from '../../services/tipos.service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-busqueda-ejemplares-digitales',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './busquedaejemplaresdigitales.component.html'
})
export class BusquedaEjemplaresDigitalesComponent implements OnInit {

  // LISTAS BASE
  ejemplares: EjemplarDigital[] = [];
  areas: Areas[] = [];
  editoriales: Editoriales[] = [];
  tiposDigitales: Tipos[] = [];

  // PARAMETROS OPCIONALES DE BUSQUEDA
  filtroTitulo: string = '';
  filtroAutor: string = '';
  filtroCoda: number | null = null;
  filtroCode: number | null = null;
  filtroCodtipo: number | null = null;

  // PAGINACION (10 ELEMENTOS POR PAGINA)
  paginaActual: number = 1;
  elementosPorPagina: number = 10;

  cargando: boolean = false;

  constructor(
    private textosService: TextosService,
    private areasService: AreasService,
    private editorialesService: EditorialesService,
    private tiposService: TiposService
  ) {}

  ngOnInit(): void {
    this.cargarDatosIniciales();
  }

  cargarDatosIniciales(): void {
    this.cargando = true;

    this.textosService.listarEjemplaresDigitales().subscribe({
      next: (datos) => {
        this.ejemplares = datos;
        this.cargando = false;
      },
      error: (error) => {
        console.error('Error al cargar ejemplares digitales:', error);
        this.cargando = false;
      }
    });

    this.areasService.listarAreas().subscribe({
      next: (datos) => {
        this.areas = datos
          .filter(a => a.estado === 1)
          .sort((a, b) => a.nombre.localeCompare(b.nombre));
      },
      error: (error) => {
        console.error('Error al cargar áreas:', error);
      }
    });

    this.editorialesService.listarEditoriales().subscribe({
      next: (datos) => {
        this.editoriales = datos
          .filter(e => e.estado === 1)
          .sort((a, b) => a.nombre.localeCompare(b.nombre));
      },
      error: (error) => {
        console.error('Error al cargar editoriales:', error);
      }
    });

    this.tiposService.listarTipos().subscribe({
      next: (datos) => {
        this.tiposDigitales = datos
          .filter(t => t.estado === 1 && t.sw === 1)
          .sort((a, b) => a.nombre.localeCompare(b.nombre));
      },
      error: (error) => {
        console.error('Error al cargar tipos:', error);
      }
    });
  }

  // REINICIAR PAGINACION AL CAMBIAR CUALQUIER FILTRO
  alCambiarFiltro(): void {
    this.paginaActual = 1;
  }

  // LIMPIAR TODOS LOS PARAMETROS
  limpiarFiltros(): void {
    this.filtroTitulo = '';
    this.filtroAutor = '';
    this.filtroCoda = null;
    this.filtroCode = null;
    this.filtroCodtipo = null;
    this.paginaActual = 1;
  }

  get hayFiltrosActivos(): boolean {
    return (
      this.filtroTitulo.trim().length > 0 ||
      this.filtroAutor.trim().length > 0 ||
      this.filtroCoda !== null ||
      this.filtroCode !== null ||
      this.filtroCodtipo !== null
    );
  }

  

  // FORMATEAR FECHA LOCALDATE (YYYY-MM-DD -> DD/MM/YYYY) SIN DESFASE HORARIO
  formatearFecha(fecha?: string): string {
    if (!fecha) {
      return '';
    }
    const partes = fecha.split('-');
    if (partes.length === 3) {
      return `${partes[2]}/${partes[1]}/${partes[0]}`;
    }
    return fecha;
  }

  // RESULTADOS FILTRADOS SEGUN LOS 5 PARAMETROS OPCIONALES
  get ejemplaresFiltrados(): EjemplarDigital[] {
    const tituloBuscado = this.filtroTitulo.trim().toLowerCase();
    const autorBuscado = this.filtroAutor.trim().toLowerCase();

    return this.ejemplares.filter(item => {
      const coincideTitulo =
        !tituloBuscado ||
        (item.titulo ?? '').toLowerCase().includes(tituloBuscado);

      const coincideAutor =
        !autorBuscado ||
        (item.autores ?? '').toLowerCase().includes(autorBuscado);

      const coincideArea =
        this.filtroCoda === null ||
        item.coda === this.filtroCoda;

      const coincideEditorial =
        this.filtroCode === null ||
        item.code === this.filtroCode;

      const coincideTipo =
        this.filtroCodtipo === null ||
        item.codtipo === this.filtroCodtipo;

      return (
        coincideTitulo &&
        coincideAutor &&
        coincideArea &&
        coincideEditorial &&
        coincideTipo
      );
    });
  }

  // PAGINACION
  get ejemplaresPaginados(): EjemplarDigital[] {
    const inicio = (this.paginaActual - 1) * this.elementosPorPagina;
    return this.ejemplaresFiltrados.slice(inicio, inicio + this.elementosPorPagina);
  }

  get totalPaginas(): number {
    return Math.ceil(this.ejemplaresFiltrados.length / this.elementosPorPagina);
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
}