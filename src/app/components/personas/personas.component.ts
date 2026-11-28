import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';

import { Personas } from '../../models/personas';

import { PersonasService } from '../../services/personas.service';
import { UsuariosService } from '../../services/usuarios.service';

import { EditarPersonaComponent } from './child-components/editar-persona/editar-persona.component';
import { NuevaPersonaComponent } from './child-components/nueva-persona/nueva-persona.component';
import { DetallePersonaComponent } from './child-components/detalle-persona/detalle-persona.component';
import { UsuariosComponent } from '../usuarios/usuarios.component';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-personas',
  standalone: true,
  imports: [
    FormsModule,
    EditarPersonaComponent,
    NuevaPersonaComponent,
    UsuariosComponent,
    DetallePersonaComponent
  ],
  templateUrl: './personas.component.html'
})
export class PersonasComponent implements OnInit, OnDestroy {

  // PERSONAS
  personas: Personas[] = [];
  fotosPersonas: { [codper: number]: SafeUrl } = {};
  private urlsTemporales: string[] = [];

  // FILTROS
  filtroNombre: string = '';
  busquedaNombre: string = '';
  tipoSeleccionado: string = 'TODOS';
  estadoSeleccionado: string = 'ACTIVOS';

  // ACTIVAR / DESACTIVAR
  personaSeleccionada: Personas | null = null;
  accionSeleccionada: 'activar' | 'desactivar' | null = null;
  mostrarConfirmacion: boolean = false;

  // NUEVA PERSONA
  mostrarNuevaPersona: boolean = false;

  // EDITAR PERSONA
  personaEditar: Personas | null = null;
  mostrarEditar: boolean = false;

  // DETALLE PERSONA
  personaDetalle: Personas | null = null;
  mostrarDetalle: boolean = false;

  // USUARIO
  personaUsuario: Personas | null = null;
  mostrarUsuario: boolean = false;
  usuariosAsignados: number[] = [];

  // FOTO
  fechaFotos: number = Date.now();

  // PAGINACION
  paginaActual: number = 1;
  personasPorPagina: number = 4;

  constructor(
    private personasService: PersonasService,
    private usuariosService: UsuariosService,
    private sanitizer: DomSanitizer
  ) {}

  // INICIO
  ngOnInit(): void {
    this.cargarPersonas();
    this.cargarUsuariosAsignados();
  }

  ngOnDestroy(): void {
    this.liberarUrlsTemporales();
  }

  private liberarUrlsTemporales(): void {
    this.urlsTemporales.forEach(url => URL.revokeObjectURL(url));
    this.urlsTemporales = [];
  }

  private cargarFotosProtegidas(): void {
    this.liberarUrlsTemporales();
    this.fotosPersonas = {};

    this.personas.forEach(persona => {
      const codper = persona.codper;
      if (codper !== undefined && persona.foto) {
        this.personasService.obtenerFotoBlob(persona.foto).subscribe({
          next: (blob) => {
            const rawUrl = URL.createObjectURL(blob);
            this.urlsTemporales.push(rawUrl);
            this.fotosPersonas[codper] = this.sanitizer.bypassSecurityTrustUrl(rawUrl);
          },
          error: (error) => {
            console.error(`Error al cargar foto de persona ${codper}:`, error);
          }
        });
      }
    });
  }

  // CARGAR PERSONAS
  cargarPersonas(): void {
    this.personasService.listarPersonas().subscribe({
      next: (datos) => {
        this.personas = datos;
        this.fechaFotos = Date.now();
        this.cargarFotosProtegidas();
      },
      error: (error) => {
        console.error('Error al cargar personas:', error);
      }
    });
  }


  // FILTROS
  get personasFiltradas(): Personas[] {
    return this.personas.filter(persona => {

      const textoBusqueda =
        this.busquedaNombre.toLowerCase();

      const coincideNombre =
        persona.nombre.toLowerCase().includes(textoBusqueda) ||
        (persona.ap ?? '').toLowerCase().includes(textoBusqueda) ||
        (persona.am ?? '').toLowerCase().includes(textoBusqueda);

      const coincideTipo =
        this.tipoSeleccionado === 'TODOS' ||
        persona.tipoper === this.tipoSeleccionado;

      const coincideEstado =
        this.estadoSeleccionado === 'TODOS' ||
        (
          this.estadoSeleccionado === 'ACTIVOS' &&
          persona.estado === 1
        ) ||
        (
          this.estadoSeleccionado === 'BAJAS' &&
          persona.estado === 0
        );

      return (
        coincideNombre &&
        coincideTipo &&
        coincideEstado
      );
    });
  }

  // ACTIVAR
  solicitarActivar(persona: Personas): void {
    this.personaSeleccionada = persona;
    this.accionSeleccionada = 'activar';
    this.mostrarConfirmacion = true;
  }

  // DESACTIVAR
  solicitarDesactivar(persona: Personas): void {
    this.personaSeleccionada = persona;
    this.accionSeleccionada = 'desactivar';
    this.mostrarConfirmacion = true;
  }

  // CONFIRMAR ACCION
  confirmarAccion(): void {
    if (!this.accionSeleccionada) {
      return;
    }

    if (!this.personaSeleccionada) {
      return;
    }

    const nuevoEstado =
      this.accionSeleccionada === 'activar'
        ? 1
        : 0;

    const personaActualizada: Personas = {
      ...this.personaSeleccionada,
      estado: nuevoEstado
    };

    this.personasService
      .actualizarPersona(personaActualizada)
      .subscribe({
        next: () => {
          this.cargarPersonas();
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
    this.personaSeleccionada = null;
    this.accionSeleccionada = null;
  }

  // NUEVA PERSONA
  abrirNuevaPersona(): void {
    this.mostrarNuevaPersona = true;
  }

  cerrarNuevaPersona(): void {
    this.mostrarNuevaPersona = false;
  }

  personaCreada(): void {
    this.cargarPersonas();
  }

  // EDITAR PERSONA
  editarPersona(persona: Personas): void {
    this.personaEditar = persona;
    this.mostrarEditar = true;
  }

  cerrarEditar(): void {
    this.mostrarEditar = false;
    this.personaEditar = null;
  }

  // DETALLE
  verPersona(persona: Personas): void {
    this.personaDetalle = persona;
    this.mostrarDetalle = true;
  }

  cerrarDetalle(): void {
    this.mostrarDetalle = false;
    this.personaDetalle = null;
  }

  // USUARIO
  abrirUsuario(persona: Personas): void {
    this.personaUsuario = persona;
    this.mostrarUsuario = true;
  }

  cerrarUsuario(): void {
    this.mostrarUsuario = false;
    this.personaUsuario = null;
    this.cargarUsuariosAsignados();
  }

  cargarUsuariosAsignados(): void {
    this.usuariosService.listarUsuarios().subscribe({
      next: (usuarios) => {
        this.usuariosAsignados = usuarios
          .filter(
            usuario =>
              usuario.persona?.codper !== undefined
          )
          .map(
            usuario =>
              usuario.persona.codper
          );
      },
      error: (error) => {
        console.error(
          'Error al cargar usuarios:',
          error
        );
      }
    });
  }

  tieneUsuario(
    codper: number | undefined
  ): boolean {
    if (codper === undefined) {
      return false;
    }

    return this.usuariosAsignados.includes(codper);
  }

  // FOTO
  @HostListener('window:fotoActualizada')
  actualizarFotoUsuario(): void {
    this.cargarPersonas();
  }

  // PAGINACION
  get personasPaginadas(): Personas[] {
    const inicio =
      (this.paginaActual - 1) *
      this.personasPorPagina;

    const fin =
      inicio +
      this.personasPorPagina;

    return this.personasFiltradas.slice(
      inicio,
      fin
    );
  }

  get totalPaginas(): number {
    return Math.ceil(
      this.personasFiltradas.length /
      this.personasPorPagina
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