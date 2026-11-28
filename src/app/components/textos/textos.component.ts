import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { TextosResponse } from '../../models/textos-response';
import { Areas } from '../../models/areas';
import { Editoriales } from '../../models/editoriales';
import { Tipos } from '../../models/tipos';
import { TipotexResponse } from '../../models/tipotex-response';

import { TextosService } from '../../services/textos.service';
import { AreasService } from '../../services/areas.service';
import { EditorialesService } from '../../services/editoriales.service';
import { TiposService } from '../../services/tipos.service';
import { TipotexService } from '../../services/tipotex.service';

import { NuevoTextoComponent } from './child-components/nuevo-texto/nuevo-texto.component';
import { EditarTextoComponent } from './child-components/editar-texto/editar-texto.component';

@Component({
  selector: 'app-textos',
  standalone: true,
  imports: [
    FormsModule,
    NuevoTextoComponent,
    EditarTextoComponent
  ],
  templateUrl: './textos.component.html'
})
export class TextosComponent implements OnInit {

  // TEXTOS
  textos: TextosResponse[] = [];

  // RELACIONES TEXTO - TIPO
  tiposTexto: TipotexResponse[] = [];

  // LISTAS PARA FILTROS
  areas: Areas[] = [];
  editoriales: Editoriales[] = [];
  tipos: Tipos[] = [];

  // FILTROS
  filtroTitulo: string = '';
  busquedaTitulo: string = '';

  areaSeleccionada: number | null = null;
  editorialSeleccionada: number | null = null;
  tipoSeleccionado: number | null = null;

  estadoSeleccionado: 'ACTIVOS' | 'BAJAS' | 'TODOS' = 'ACTIVOS';

  // ACTIVAR / DESACTIVAR
  textoSeleccionado: TextosResponse | null = null;
  accionSeleccionada: 'activar' | 'desactivar' | null = null;
  mostrarConfirmacion: boolean = false;

  // NUEVO TEXTO
  mostrarNuevoTexto: boolean = false;

  // EDITAR TEXTO
  textoEditar: TextosResponse | null = null;
  mostrarEditar: boolean = false;

  // PAGINACION
  paginaActual: number = 1;
  textosPorPagina: number = 5;

  constructor(
    private textosService: TextosService,
    private areasService: AreasService,
    private editorialesService: EditorialesService,
    private tiposService: TiposService,
    private tipotexService: TipotexService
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

        if (
          this.paginaActual > this.totalPaginas &&
          this.totalPaginas > 0
        ) {
          this.paginaActual = this.totalPaginas;
        }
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

  // BUSCAR POR TITULO
  buscarTitulo(): void {
    this.busquedaTitulo = this.filtroTitulo.trim();
    this.paginaActual = 1;
  }

  // CAMBIO DE FILTRO
  cambiarFiltro(): void {
    this.paginaActual = 1;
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
        this.estadoSeleccionado === 'TODOS' ||
        (this.estadoSeleccionado === 'ACTIVOS' && texto.estado === 1) ||
        (this.estadoSeleccionado === 'BAJAS' && texto.estado === 0);

      return (
        coincideTitulo &&
        coincideArea &&
        coincideEditorial &&
        coincideTipo &&
        coincideEstado
      );
    });
  }

  // NUEVO TEXTO
  abrirNuevoTexto(): void {
    this.mostrarNuevoTexto = true;
  }

  cerrarNuevoTexto(): void {
    this.mostrarNuevoTexto = false;
  }

  // TEXTO CREADO
  textoCreado(): void {
    this.paginaActual = 1;
    this.cargarTextos();
    this.cargarTiposTexto();
  }

  // EDITAR TEXTO
  editarTexto(texto: TextosResponse): void {
    this.textoEditar = texto;
    this.mostrarEditar = true;
  }

  // CERRAR EDITAR
  cerrarEditar(): void {
    this.mostrarEditar = false;
    this.textoEditar = null;
  }

  // TEXTO ACTUALIZADO
  textoActualizado(): void {
    this.cargarTextos();
    this.cargarTiposTexto();
  }

  // ACTIVAR
  solicitarActivar(texto: TextosResponse): void {
    this.textoSeleccionado = texto;
    this.accionSeleccionada = 'activar';
    this.mostrarConfirmacion = true;
  }

  // DESACTIVAR
  solicitarDesactivar(texto: TextosResponse): void {
    this.textoSeleccionado = texto;
    this.accionSeleccionada = 'desactivar';
    this.mostrarConfirmacion = true;
  }

  // CONFIRMAR ACCION
  confirmarAccion(): void {
    if (!this.textoSeleccionado || !this.accionSeleccionada) {
      return;
    }

    const nuevoEstado = this.accionSeleccionada === 'activar' ? 1 : 0;

    this.textosService
      .cambiarEstadoTexto(this.textoSeleccionado.codt, nuevoEstado)
      .subscribe({
        next: () => {
          this.cargarTextos();
          this.cerrarConfirmacion();
        },
        error: (error) => {
          console.error('Error al actualizar estado del texto:', error);
        }
      });
  }

  // CERRAR CONFIRMACION
  cerrarConfirmacion(): void {
    this.mostrarConfirmacion = false;
    this.textoSeleccionado = null;
    this.accionSeleccionada = null;
  }

  // TEXTOS PAGINADOS
  get textosPaginados(): TextosResponse[] {
    const inicio = (this.paginaActual - 1) * this.textosPorPagina;
    const fin = inicio + this.textosPorPagina;
    return this.textosFiltrados.slice(inicio, fin);
  }

  // TOTAL PAGINAS
  get totalPaginas(): number {
    return Math.ceil(this.textosFiltrados.length / this.textosPorPagina);
  }

  // PAGINA ANTERIOR
  paginaAnterior(): void {
    if (this.paginaActual > 1) {
      this.paginaActual--;
    }
  }

  // PAGINA SIGUIENTE
  paginaSiguiente(): void {
    if (this.paginaActual < this.totalPaginas) {
      this.paginaActual++;
    }
  }

  // PAGINAS
  get paginas(): number[] {
    return Array.from({ length: this.totalPaginas }, (_, i) => i + 1);
  }

  // IR A PAGINA
  irPagina(pagina: number): void {
    this.paginaActual = pagina;
  }

  // OBTENER NOMBRE DEL TIPO
  obtenerTipoTexto(codt: number): string {
    const relacion = this.tiposTexto.find(
      tipoTexto => tipoTexto.codt === codt
    );

    return relacion?.nombreTipo ?? '';
  }
}