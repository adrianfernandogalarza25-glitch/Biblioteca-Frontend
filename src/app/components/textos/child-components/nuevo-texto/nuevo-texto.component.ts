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

import { CrearTexto } from '../../../../models/crear-texto';
import { Areas } from '../../../../models/areas';
import { Editoriales } from '../../../../models/editoriales';
import { Tipos } from '../../../../models/tipos';
import { Autores } from '../../../../models/autores';

import { TextosService } from '../../../../services/textos.service';
import { AreasService } from '../../../../services/areas.service';
import { EditorialesService } from '../../../../services/editoriales.service';
import { TiposService } from '../../../../services/tipos.service';
import { AutoresService } from '../../../../services/autores.service';

@Component({
  selector: 'app-nuevo-texto',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './nuevo-texto.component.html'
})
export class NuevoTextoComponent implements OnInit, OnChanges {

  // MOSTRAR MODAL
  @Input()
  mostrar: boolean = false;

  // EVENTOS
  @Output()
  cerrar = new EventEmitter<void>();

  @Output()
  creado = new EventEmitter<void>();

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
  archivoSeleccionado: File | null = null;

  // LISTAS
  areas: Areas[] = [];
  editoriales: Editoriales[] = [];
  tipos: Tipos[] = [];
  autores: Autores[] = [];
  autoresSeleccionados: Autores[] = [];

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

  // CONFIRMACION Y EXITO
  mostrarConfirmacion: boolean = false;
  mostrarExito: boolean = false;
  mostrarDocumentoDigital: boolean = false;

  constructor(
    private textosService: TextosService,
    private areasService: AreasService,
    private editorialesService: EditorialesService,
    private tiposService: TiposService,
    private autoresService: AutoresService
  ) {}

  // INICIO
  ngOnInit(): void {
    this.cargarCatalogos();
  }

  // RECARGAR CATALOGOS AL ABRIR MODAL
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['mostrar'] && this.mostrar) {
      this.cargarCatalogos();
    }
  }

  cargarCatalogos(): void {
    this.cargarAreas();
    this.cargarEditoriales();
    this.cargarTipos();
    this.cargarAutores();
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

  // CARGAR AUTORES
  cargarAutores(): void {
    this.autoresService.listarAutores().subscribe({
      next: (datos) => {
        this.autores = datos.filter(autor => autor.estado === 1);
      },
      error: (error) => {
        console.error('Error al cargar autores:', error);
      }
    });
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

  // CAPTURAR ARCHIVO SELECCIONADO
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
  guardarTexto(): void {
    if (this.mostrarConfirmacion) {
      return;
    }

    this.limpiarErrores();
    this.mostrarConfirmacion = true;
  }

  // CONFIRMAR CREACION
  confirmarCrearTexto(): void {
    this.mostrarConfirmacion = false;
    this.limpiarErrores();

    const autoresIds: number[] =
      this.autoresSeleccionados
        .map(autor => autor.coda)
        .filter((coda): coda is number => coda !== undefined);

    const nuevoTexto: CrearTexto = {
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
      new Blob([JSON.stringify(nuevoTexto)], { type: 'application/json' })
    );

    if (this.mostrarDocumentoDigital && this.archivoSeleccionado) {
      formData.append('archivo', this.archivoSeleccionado);
    }

    this.textosService.crearTextoCompleto(formData).subscribe({
      next: () => {
        this.finalizar();
      },
      error: (error) => {
        console.error('Error al crear texto:', error);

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
              : 'No se pudo registrar el texto.');
        }
      }
    });
  }

  // FINALIZAR REGISTRO
  finalizar(): void {
    this.creado.emit();
    this.mostrarExito = true;
  }

  // ACEPTAR MENSAJE DE EXITO
  aceptarExito(): void {
    this.limpiarFormulario();
    this.limpiarErrores();
    this.mostrarExito = false;
    this.cerrar.emit();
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
    this.mostrarExito = false;
    this.cerrar.emit();
  }

  // LIMPIAR FORMULARIO
  limpiarFormulario(): void {
    this.titulo = '';
    this.resumen = '';
    this.isbn = '';
    this.mostrarDocumentoDigital = false;

    this.edicion = null;
    this.fechapub = null;

    this.coda = null;
    this.code = null;
    this.codtipo = null;

    this.autorSeleccionado = null;
    this.archivoSeleccionado = null;
    this.autoresSeleccionados = [];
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