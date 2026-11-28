import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { TextosResponse } from '../../models/textos-response';
import { Areas } from '../../models/areas';
import { Editoriales } from '../../models/editoriales';
import { Tipos } from '../../models/tipos';
import { TipotexResponse } from '../../models/tipotex-response';
import { Ejemplares } from '../../models/ejemplares';
import { ActualizarEjemplar } from '../../models/actualizarEjemplar';

import { TextosService } from '../../services/textos.service';
import { AreasService } from '../../services/areas.service';
import { EditorialesService } from '../../services/editoriales.service';
import { TiposService } from '../../services/tipos.service';
import { TipotexService } from '../../services/tipotex.service';
import { EjemplaresService } from '../../services/ejemplares.service';

import { NuevoEjemplarComponent } from './child-components/nuevo-ejemplar/nuevo-ejemplar.component';
import { EditarEjemplarComponent } from './child-components/editar-ejemplar/editar-ejemplar.component';

@Component({
  selector: 'app-ejemplares',
  standalone: true,
  imports: [
    FormsModule,
    NuevoEjemplarComponent,
    EditarEjemplarComponent
  ],
  templateUrl: './ejemplares.component.html'
})
export class EjemplaresComponent implements OnInit {

  // TEXTOS
  textos: TextosResponse[] = [];
  textoSeleccionado: TextosResponse | null = null;

  // RELACIONES TEXTO - TIPO
  tiposTexto: TipotexResponse[] = [];

  // EJEMPLARES
  ejemplares: Ejemplares[] = [];
  mostrarNuevoEjemplar: boolean = false;

  ejemplarEditar: Ejemplares | null = null;
  mostrarEditarEjemplar: boolean = false;
  ejemplarSeleccionado: Ejemplares | null = null;

  accionSeleccionada: 'activar' | 'desactivar' | null = null;
  mostrarConfirmacion: boolean = false;
  errorAccion: string = '';

  // LISTAS PARA FILTROS
  areas: Areas[] = [];
  editoriales: Editoriales[] = [];
  tipos: Tipos[] = [];

  // FILTROS TEXTOS
  filtroTitulo: string = '';
  busquedaTitulo: string = '';

  areaSeleccionada: number | null = null;
  editorialSeleccionada: number | null = null;
  tipoSeleccionado: number | null = null;

  estadoTextoSeleccionado: 'ACTIVOS' | 'BAJAS' | 'TODOS' = 'ACTIVOS';

  // FILTRO EJEMPLARES
  estadoEjemplarSeleccionado: 'ACTIVOS' | 'BAJAS' = 'ACTIVOS';

  // PAGINACION TEXTOS
  paginaTextoActual: number = 1;
  textosPorPagina: number = 2;

  // PAGINACION EJEMPLARES
  paginaEjemplarActual: number = 1;
  ejemplaresPorPagina: number = 2;

  constructor(
    private textosService: TextosService,
    private areasService: AreasService,
    private editorialesService: EditorialesService,
    private tiposService: TiposService,
    private tipotexService: TipotexService,
    private ejemplaresService: EjemplaresService
  ) {}

  // INICIO
  ngOnInit(): void {
    this.cargarTextos();
    this.cargarAreas();
    this.cargarEditoriales();
    this.cargarTipos();
    this.cargarTiposTexto();
  }

  // CARGAR TEXTOS
  cargarTextos(): void {
    this.textosService.listarTextos().subscribe({
      next: (datos) => {
        this.textos = datos;
      },
      error: (error) => {
        console.error('Error al cargar textos:', error);
      }
    });
  }

  // CARGAR AREAS
  cargarAreas(): void {
    this.areasService.listarAreas().subscribe({
      next: (datos) => {
        this.areas = datos.filter(area => area.estado === 1);
      },
      error: (error) => {
        console.error('Error al cargar áreas:', error);
      }
    });
  }

  // CARGAR EDITORIALES
  cargarEditoriales(): void {
    this.editorialesService.listarEditoriales().subscribe({
      next: (datos) => {
        this.editoriales = datos.filter(editorial => editorial.estado === 1);
      },
      error: (error) => {
        console.error('Error al cargar editoriales:', error);
      }
    });
  }

  // CARGAR TIPOS
  cargarTipos(): void {
    this.tiposService.listarTipos().subscribe({
      next: (datos) => {
        this.tipos = datos.filter(tipo => tipo.estado === 1);
      },
      error: (error) => {
        console.error('Error al cargar tipos:', error);
      }
    });
  }

  // CARGAR RELACIONES TEXTO - TIPO
  cargarTiposTexto(): void {
    this.tipotexService.listarTipotexDto().subscribe({
      next: (datos) => {
        this.tiposTexto = datos;
      },
      error: (error) => {
        console.error('Error al cargar tipos de textos:', error);
      }
    });
  }

  // SELECCIONAR TEXTO
  seleccionarTexto(texto: TextosResponse): void {
    this.textoSeleccionado = texto;
    this.paginaEjemplarActual = 1;
    this.cargarEjemplaresTexto(texto.codt);
  }

  // CARGAR EJEMPLARES DEL TEXTO
  cargarEjemplaresTexto(codt: number): void {
    this.ejemplaresService.listarEjemplaresPorTexto(codt).subscribe({
      next: (datos) => {
        this.ejemplares = datos;

        if (
          this.paginaEjemplarActual > this.totalPaginasEjemplares &&
          this.totalPaginasEjemplares > 0
        ) {
          this.paginaEjemplarActual = this.totalPaginasEjemplares;
        }
      },
      error: (error) => {
        console.error('Error al cargar ejemplares:', error);
      }
    });
  }

  // BUSCAR TITULO
  buscarTitulo(): void {
    this.busquedaTitulo = this.filtroTitulo.trim();
    this.paginaTextoActual = 1;
  }

  // CAMBIO FILTRO TEXTOS
  cambiarFiltroTexto(): void {
    this.paginaTextoActual = 1;
  }

  // CAMBIO FILTRO EJEMPLARES
  cambiarFiltroEjemplar(): void {
    this.paginaEjemplarActual = 1;
  }

  // FILTRAR TEXTOS
  get textosFiltrados(): TextosResponse[] {
    const textoBusqueda = this.busquedaTitulo.toLowerCase();

    return this.textos.filter(texto => {
      const coincideTitulo =
        texto.titulo.toLowerCase().includes(textoBusqueda);

      const coincideArea =
        this.areaSeleccionada === null ||
        texto.coda === this.areaSeleccionada;

      const coincideEditorial =
        this.editorialSeleccionada === null ||
        texto.code === this.editorialSeleccionada;

      const coincideTipo =
        this.tipoSeleccionado === null ||
        this.tiposTexto.some(
          relacion =>
            relacion.codt === texto.codt &&
            relacion.codtipo === this.tipoSeleccionado
        );

      const coincideEstado =
        this.estadoTextoSeleccionado === 'TODOS' ||
        (this.estadoTextoSeleccionado === 'ACTIVOS' && texto.estado === 1) ||
        (this.estadoTextoSeleccionado === 'BAJAS' && texto.estado === 0);

      return (
        coincideTitulo &&
        coincideArea &&
        coincideEditorial &&
        coincideTipo &&
        coincideEstado
      );
    });
  }

  // FILTRAR EJEMPLARES
  get ejemplaresFiltrados(): Ejemplares[] {
    return this.ejemplares.filter(
      ejemplar =>
        (this.estadoEjemplarSeleccionado === 'ACTIVOS' && ejemplar.estado === 1) ||
        (this.estadoEjemplarSeleccionado === 'BAJAS' && ejemplar.estado === 0)
    );
  }

  // OBTENER TIPO
  obtenerTipoTexto(codt: number): string {
    const relacion = this.tiposTexto.find(
      tipoTexto => tipoTexto.codt === codt
    );

    return relacion?.nombreTipo ?? '';
  }

  // NUEVO EJEMPLAR
  abrirNuevoEjemplar(): void {
    if (!this.textoSeleccionado || this.textoSeleccionado.estado !== 1) {
      return;
    }

    this.mostrarNuevoEjemplar = true;
  }

  cerrarNuevoEjemplar(): void {
    this.mostrarNuevoEjemplar = false;
  }

  // EJEMPLAR CREADO
  ejemplarCreado(): void {
    if (!this.textoSeleccionado) {
      return;
    }

    this.paginaEjemplarActual = 1;
    this.cargarEjemplaresTexto(this.textoSeleccionado.codt);
  }

  // EDITAR EJEMPLAR
  abrirEditarEjemplar(ejemplar: Ejemplares): void {
    this.ejemplarEditar = ejemplar;
    this.mostrarEditarEjemplar = true;
  }

  // CERRAR EDITAR
  cerrarEditarEjemplar(): void {
    this.mostrarEditarEjemplar = false;
    this.ejemplarEditar = null;
  }

  // EJEMPLAR ACTUALIZADO
  ejemplarActualizado(): void {
    if (!this.textoSeleccionado) {
      return;
    }

    this.cargarEjemplaresTexto(this.textoSeleccionado.codt);
  }

  // TEXTOS PAGINADOS
  get textosPaginados(): TextosResponse[] {
    const inicio = (this.paginaTextoActual - 1) * this.textosPorPagina;
    return this.textosFiltrados.slice(inicio, inicio + this.textosPorPagina);
  }

  // TOTAL PAGINAS TEXTOS
  get totalPaginasTextos(): number {
    return Math.ceil(this.textosFiltrados.length / this.textosPorPagina);
  }

  // PAGINAS TEXTOS
  get paginasTextos(): number[] {
    return Array.from({ length: this.totalPaginasTextos }, (_, i) => i + 1);
  }

  // PAGINA ANTERIOR TEXTOS
  paginaAnteriorTextos(): void {
    if (this.paginaTextoActual > 1) {
      this.paginaTextoActual--;
    }
  }

  // PAGINA SIGUIENTE TEXTOS
  paginaSiguienteTextos(): void {
    if (this.paginaTextoActual < this.totalPaginasTextos) {
      this.paginaTextoActual++;
    }
  }

  // IR PAGINA TEXTOS
  irPaginaTextos(pagina: number): void {
    this.paginaTextoActual = pagina;
  }

  // EJEMPLARES PAGINADOS
  get ejemplaresPaginados(): Ejemplares[] {
    const inicio = (this.paginaEjemplarActual - 1) * this.ejemplaresPorPagina;
    return this.ejemplaresFiltrados.slice(inicio, inicio + this.ejemplaresPorPagina);
  }

  // TOTAL PAGINAS EJEMPLARES
  get totalPaginasEjemplares(): number {
    return Math.ceil(this.ejemplaresFiltrados.length / this.ejemplaresPorPagina);
  }

  // PAGINAS EJEMPLARES
  get paginasEjemplares(): number[] {
    return Array.from({ length: this.totalPaginasEjemplares }, (_, i) => i + 1);
  }

  // PAGINA ANTERIOR EJEMPLARES
  paginaAnteriorEjemplares(): void {
    if (this.paginaEjemplarActual > 1) {
      this.paginaEjemplarActual--;
    }
  }

  // PAGINA SIGUIENTE EJEMPLARES
  paginaSiguienteEjemplares(): void {
    if (this.paginaEjemplarActual < this.totalPaginasEjemplares) {
      this.paginaEjemplarActual++;
    }
  }

  // IR PAGINA EJEMPLARES
  irPaginaEjemplares(pagina: number): void {
    this.paginaEjemplarActual = pagina;
  }

  // SOLICITAR ACTIVAR
  solicitarActivar(ejemplar: Ejemplares): void {
    this.ejemplarSeleccionado = ejemplar;
    this.accionSeleccionada = 'activar';
    this.errorAccion = '';
    this.mostrarConfirmacion = true;
  }

  // SOLICITAR DESACTIVAR
  solicitarDesactivar(ejemplar: Ejemplares): void {
    this.ejemplarSeleccionado = ejemplar;
    this.accionSeleccionada = 'desactivar';
    this.errorAccion = '';
    this.mostrarConfirmacion = true;
  }

  // CONFIRMAR ACCION
  confirmarAccion(): void {
    if (!this.ejemplarSeleccionado || !this.accionSeleccionada) {
      return;
    }

    this.errorAccion = '';

    const nuevoEstado = this.accionSeleccionada === 'activar' ? 1 : 0;

    const ejemplarActualizado: ActualizarEjemplar = {
      nuevoCodinv: this.ejemplarSeleccionado.codinv,
      estado: nuevoEstado
    };

    this.ejemplaresService
      .actualizarEjemplar(this.ejemplarSeleccionado.codinv, ejemplarActualizado)
      .subscribe({
        next: () => {
          if (this.textoSeleccionado) {
            this.cargarEjemplaresTexto(this.textoSeleccionado.codt);
          }

          this.cerrarConfirmacion();
        },
        error: (error) => {
          console.error('Error al cambiar estado del ejemplar:', error);

          this.errorAccion =
            error?.error?.estado ??
            error?.error?.message ??
            (typeof error?.error === 'string'
              ? error.error
              : 'No se pudo actualizar el estado del ejemplar.');
        }
      });
  }

  // CERRAR CONFIRMACION
  cerrarConfirmacion(): void {
    this.mostrarConfirmacion = false;
    this.ejemplarSeleccionado = null;
    this.accionSeleccionada = null;
    this.errorAccion = '';
  }
}