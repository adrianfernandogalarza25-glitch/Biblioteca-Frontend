import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges
} from '@angular/core';

import { FormsModule } from '@angular/forms';

import { TextosResponse } from '../../../../models/textos-response';
import { ActualizarTexto } from '../../../../models/actualizar-texto';
import { Areas } from '../../../../models/areas';
import { Editoriales } from '../../../../models/editoriales';
import { Tipos } from '../../../../models/tipos';
import { Autores } from '../../../../models/autores';
import { TipotexResponse } from '../../../../models/tipotex-response';
import { EscribenResponse } from '../../../../models/escriben-response';

import { TextosService } from '../../../../services/textos.service';
import { AreasService } from '../../../../services/areas.service';
import { EditorialesService } from '../../../../services/editoriales.service';
import { TiposService } from '../../../../services/tipos.service';
import { AutoresService } from '../../../../services/autores.service';
import { TipotexService } from '../../../../services/tipotex.service';
import { EscribenService } from '../../../../services/escriben.service';

@Component({
  selector: 'app-editar-texto',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './editar-texto.component.html'
})
export class EditarTextoComponent implements OnInit, OnChanges {

  // MOSTRAR MODAL
  @Input()
  mostrar: boolean = false;

  // TEXTO A EDITAR
  @Input()
  texto: TextosResponse | null = null;

  // EVENTOS
  @Output()
  cerrar = new EventEmitter<void>();

  @Output()
  actualizado = new EventEmitter<void>();

  // DATOS
  titulo: string = '';
  resumen: string = '';
  isbn: string = '';

  edicion: number | null = null;
  fechapub: string | null = null;

  coda: number | null = null;
  code: number | null = null;
  codtipo: number | null = null;

  autorSeleccionado: number | null = null;

  // DOCUMENTO DIGITAL
  mostrarDocumentoDigital: boolean = false;
  documentoActual: string | null = null;
  archivoSeleccionado: File | null = null;

  // LISTAS
  areas: Areas[] = [];
  editoriales: Editoriales[] = [];
  tipos: Tipos[] = [];
  autores: Autores[] = [];
  autoresSeleccionados: Autores[] = [];

  tiposTexto: TipotexResponse[] = [];
  escriben: EscribenResponse[] = [];

  // ERRORES DEL BACKEND
  errorTitulo: string = '';
  errorResumen: string = '';
  errorIsbn: string = '';
  errorEdicion: string = '';
  errorFechapub: string = '';
  errorArea: string = '';
  errorEditorial: string = '';
  errorTipo: string = '';
  errorAutores: string = '';
  errorDocumento: string = '';
  mensajeError: string = '';

  // CONFIRMACION
  mostrarConfirmacion: boolean = false;

  constructor(
    private textosService: TextosService,
    private areasService: AreasService,
    private editorialesService: EditorialesService,
    private tiposService: TiposService,
    private autoresService: AutoresService,
    private tipotexService: TipotexService,
    private escribenService: EscribenService
  ) {}

  // INICIO
  ngOnInit(): void {
    this.cargarCatalogos();
  }

  // DETECTAR TEXTO SELECCIONADO
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['texto'] || changes['mostrar']) {
      if (this.mostrar && this.texto) {
        this.cargarDatosTexto();
      }
    }
  }

  cargarCatalogos(): void {
    this.cargarAreas();
    this.cargarEditoriales();
    this.cargarTipos();
    this.cargarAutores();
    this.cargarTiposTexto();
    this.cargarEscriben();
  }

  // CARGAR DATOS DEL TEXTO
  cargarDatosTexto(): void {
    if (!this.texto) {
      return;
    }

    this.titulo = this.texto.titulo;
    this.resumen = this.texto.resumen;
    this.isbn = this.texto.isbn;

    this.edicion = this.texto.edicion;
    this.fechapub = this.texto.fechapub;

    this.coda = this.texto.coda;
    this.code = this.texto.code;

    this.archivoSeleccionado = null;
    this.mostrarConfirmacion = false;

    this.cargarCatalogos();
    this.limpiarErrores();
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
        this.cargarTipoActual();
      },
      error: (error) => {
        console.error('Error al cargar tipos:', error);
      }
    });
  }

  // CARGAR AUTORES
  cargarAutores(): void {
    this.autoresService.listarAutores().subscribe({
      next: (datos) => {
        this.autores = datos.filter(autor => autor.estado === 1);
        this.cargarAutoresActuales();
      },
      error: (error) => {
        console.error('Error al cargar autores:', error);
      }
    });
  }

  // CARGAR RELACIONES TEXTO - TIPO
  cargarTiposTexto(): void {
    this.tipotexService.listarTipotexDto().subscribe({
      next: (datos) => {
        this.tiposTexto = datos;
        this.cargarTipoActual();
      },
      error: (error) => {
        console.error('Error al cargar tipos de textos:', error);
      }
    });
  }

  // CARGAR RELACIONES TEXTO - AUTOR
  cargarEscriben(): void {
    this.escribenService.listarEscribenDto().subscribe({
      next: (datos) => {
        this.escriben = datos;
        this.cargarAutoresActuales();
      },
      error: (error) => {
        console.error('Error al cargar autores del texto:', error);
      }
    });
  }

  // CARGAR TIPO ACTUAL
  cargarTipoActual(): void {
    if (!this.texto) {
      return;
    }

    const relacion = this.tiposTexto.find(
      tipoTexto => tipoTexto.codt === this.texto?.codt
    );

    this.codtipo = relacion?.codtipo ?? null;
    this.documentoActual = relacion?.docum ?? null;

    const tipoObj = this.tipos.find(
      tipo => tipo.codtipo === this.codtipo
    );

    this.mostrarDocumentoDigital = tipoObj?.sw === 1;
  }

  // CARGAR AUTORES ACTUALES
  cargarAutoresActuales(): void {
    if (!this.texto) {
      return;
    }

    const relaciones = this.escriben.filter(
      relacion => relacion.codt === this.texto?.codt
    );

    const idsAutores = relaciones.map(relacion => relacion.coda);

    this.autoresSeleccionados = this.autores.filter(
      autor =>
        autor.coda !== undefined &&
        idsAutores.includes(autor.coda)
    );
  }

  // SELECCIONAR TIPO
  seleccionarTipo(tipo: Tipos): void {
    this.codtipo = tipo.codtipo ?? null;
    this.errorTipo = '';
    this.errorDocumento = '';
    this.mensajeError = '';

    this.mostrarDocumentoDigital = tipo.sw === 1;

    if (!this.mostrarDocumentoDigital) {
      this.archivoSeleccionado = null;
    }
  }

  // SELECCIONAR ARCHIVO
  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.errorDocumento = '';
    this.mensajeError = '';

    if (input.files && input.files.length > 0) {
      this.archivoSeleccionado = input.files[0];
    } else {
      this.archivoSeleccionado = null;
    }
  }

  // AGREGAR AUTOR
  agregarAutor(): void {
    if (this.autorSeleccionado === null) {
      return;
    }

    const autor = this.autores.find(
      item => item.coda === this.autorSeleccionado
    );

    if (!autor) {
      return;
    }

    const existe = this.autoresSeleccionados.some(
      seleccionado => seleccionado.coda === autor.coda
    );

    if (!existe) {
      this.autoresSeleccionados.push(autor);
    }

    this.autorSeleccionado = null;
    this.errorAutores = '';
    this.mensajeError = '';
  }

  // QUITAR AUTOR
  quitarAutor(coda: number): void {
    this.autoresSeleccionados =
      this.autoresSeleccionados.filter(autor => autor.coda !== coda);

    this.errorAutores = '';
    this.mensajeError = '';
  }

  // ABRIR CONFIRMACION
  guardarCambios(): void {
    if (this.mostrarConfirmacion) {
      return;
    }

    this.limpiarErrores();
    this.mostrarConfirmacion = true;
  }

  // CONFIRMAR ACTUALIZACION
  confirmarActualizarTexto(): void {
    if (!this.texto) {
      return;
    }

    this.mostrarConfirmacion = false;
    this.limpiarErrores();

    const autoresIds: number[] =
      this.autoresSeleccionados
        .map(autor => autor.coda)
        .filter((coda): coda is number => coda !== undefined);

    const textoActualizado: ActualizarTexto = {
      titulo: this.titulo,
      resumen: this.resumen,
      isbn: this.isbn,
      edicion: this.edicion,
      fechapub: this.fechapub,
      coda: this.coda,
      code: this.code,
      codtipo: this.codtipo,
      autores: autoresIds
    };

    const formData = new FormData();
    formData.append(
      'datos',
      new Blob([JSON.stringify(textoActualizado)], { type: 'application/json' })
    );

    if (this.mostrarDocumentoDigital && this.archivoSeleccionado) {
      formData.append('archivo', this.archivoSeleccionado);
    }

    this.textosService
      .actualizarTextoCompleto(this.texto.codt, formData)
      .subscribe({
        next: () => {
          this.actualizado.emit();
          this.cerrarModal();
        },
        error: (error) => {
          console.error('Error al actualizar texto:', error);

          this.errorTitulo = error?.error?.titulo ?? '';
          this.errorResumen = error?.error?.resumen ?? '';
          this.errorIsbn = error?.error?.isbn ?? '';
          this.errorEdicion = error?.error?.edicion ?? '';
          this.errorFechapub = error?.error?.fechapub ?? '';
          this.errorArea = error?.error?.area ?? '';
          this.errorEditorial = error?.error?.editorial ?? '';
          this.errorTipo = error?.error?.tipo ?? '';
          this.errorAutores = error?.error?.autores ?? '';
          this.errorDocumento = error?.error?.documento ?? '';

          if (
            !this.errorTitulo &&
            !this.errorResumen &&
            !this.errorIsbn &&
            !this.errorEdicion &&
            !this.errorFechapub &&
            !this.errorArea &&
            !this.errorEditorial &&
            !this.errorTipo &&
            !this.errorAutores &&
            !this.errorDocumento
          ) {
            this.mensajeError =
              error?.error?.message ??
              (typeof error?.error === 'string'
                ? error.error
                : 'No se pudo actualizar el texto.');
          }
        }
      });
  }

  // CANCELAR CONFIRMACION
  cancelarConfirmacion(): void {
    this.mostrarConfirmacion = false;
  }

  // CERRAR MODAL
  cerrarModal(): void {
    this.limpiarFormulario();
    this.limpiarErrores();
    this.mostrarConfirmacion = false;
    this.cerrar.emit();
  }

  // LIMPIAR FORMULARIO
  limpiarFormulario(): void {
    this.titulo = '';
    this.resumen = '';
    this.isbn = '';

    this.edicion = null;
    this.fechapub = null;

    this.coda = null;
    this.code = null;
    this.codtipo = null;

    this.autorSeleccionado = null;
    this.autoresSeleccionados = [];

    this.mostrarDocumentoDigital = false;
    this.documentoActual = null;
    this.archivoSeleccionado = null;
  }

  // LIMPIAR ERRORES
  limpiarErrores(): void {
    this.errorTitulo = '';
    this.errorResumen = '';
    this.errorIsbn = '';
    this.errorEdicion = '';
    this.errorFechapub = '';
    this.errorArea = '';
    this.errorEditorial = '';
    this.errorTipo = '';
    this.errorAutores = '';
    this.errorDocumento = '';
    this.mensajeError = '';
  }

  // LIMPIAR ERROR DEL CAMPO
  limpiarError(campo: string): void {
    if (campo === 'titulo') this.errorTitulo = '';
    if (campo === 'resumen') this.errorResumen = '';
    if (campo === 'isbn') this.errorIsbn = '';
    if (campo === 'edicion') this.errorEdicion = '';
    if (campo === 'fechapub') this.errorFechapub = '';
    if (campo === 'area') this.errorArea = '';
    if (campo === 'editorial') this.errorEditorial = '';
    if (campo === 'tipo') this.errorTipo = '';
    if (campo === 'autores') this.errorAutores = '';
    if (campo === 'documento') this.errorDocumento = '';

    this.mensajeError = '';
  }
}