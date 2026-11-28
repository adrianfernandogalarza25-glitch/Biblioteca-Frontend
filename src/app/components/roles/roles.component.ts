import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Roles } from '../../models/roles';
import { RolesService } from '../../services/roles.service';

import { NuevoRolComponent } from './child-components/nuevo-rol/nuevo-rol.component';
import { EditarRolComponent } from './child-components/editar-rol/editar-rol.component';

@Component({
  selector: 'app-roles',
  standalone: true,
  imports: [FormsModule, NuevoRolComponent, EditarRolComponent],
  templateUrl: './roles.component.html'
})
export class RolesComponent implements OnInit {

  // ROLES
  roles: Roles[] = [];

  // FILTROS
  filtroNombre: string = '';
  busquedaNombre: string = '';
  estadoSeleccionado: string = 'ACTIVOS';

  // ACTIVAR / DESACTIVAR
  rolSeleccionado: Roles | null = null;
  accionSeleccionada: 'activar' | 'desactivar' | null = null;
  mostrarConfirmacion: boolean = false;

  // NUEVO ROL
  mostrarNuevoRol: boolean = false;

  // EDITAR ROL
  rolEditar: Roles | null = null;
  mostrarEditar: boolean = false;

  // PAGINACION
  paginaActual: number = 1;
  rolesPorPagina: number = 4;

  constructor(
    private rolesService: RolesService,
    private cdr: ChangeDetectorRef
  ) {}

  // INICIO
  ngOnInit(): void {
    this.cargarRoles();
  }

  // CARGAR ROLES
  cargarRoles(): void {
    this.rolesService
      .listarRoles()
      .subscribe({
        next: (datos) => {
          this.roles = [...datos].sort(
            (a, b) => (a.codr ?? 0) - (b.codr ?? 0)
          );

          if (this.paginaActual > this.totalPaginas && this.totalPaginas > 0) {
            this.paginaActual = this.totalPaginas;
          }

          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Error al cargar roles:', error);
        }
      });
  }

  // BUSCAR POR NOMBRE
  buscar(): void {
    this.busquedaNombre = this.filtroNombre.trim();
    this.paginaActual = 1;
  }

  // CAMBIO DE FILTRO ESTADO
  cambiarFiltro(): void {
    this.paginaActual = 1;
  }

  // FILTROS
  get rolesFiltrados(): Roles[] {
    return this.roles.filter(rol => {
      const textoBusqueda = this.busquedaNombre.toLowerCase();

      const coincideNombre =
        rol.nombre.toLowerCase().includes(textoBusqueda);

      const coincideEstado =
        this.estadoSeleccionado === 'TODOS' ||
        (this.estadoSeleccionado === 'ACTIVOS' && rol.estado === 1) ||
        (this.estadoSeleccionado === 'BAJAS' && rol.estado === 0);

      return coincideNombre && coincideEstado;
    });
  }

  // ACTIVAR
  solicitarActivar(rol: Roles): void {
    this.rolSeleccionado = rol;
    this.accionSeleccionada = 'activar';
    this.mostrarConfirmacion = true;
  }

  // DESACTIVAR
  solicitarDesactivar(rol: Roles): void {
    this.rolSeleccionado = rol;
    this.accionSeleccionada = 'desactivar';
    this.mostrarConfirmacion = true;
  }

  // CONFIRMAR ACCION
  confirmarAccion(): void {
    if (!this.rolSeleccionado || !this.accionSeleccionada || this.rolSeleccionado.codr === undefined) {
      return;
    }

    const nuevoEstado = this.accionSeleccionada === 'activar' ? 1 : 0;

    const rolActualizado: Roles = {
      nombre: this.rolSeleccionado.nombre,
      estado: nuevoEstado
    };

    this.rolesService
      .actualizarRol(this.rolSeleccionado.codr, rolActualizado)
      .subscribe({
        next: () => {
          this.rolesService.notificarCambioRoles(); // <-- Avisa al select superior de MainComponent
          this.cargarRoles();
          this.cerrarConfirmacion();
        },
        error: (error) => {
          console.error('Error al actualizar estado:', error);
        }
      });
  }

  // CERRAR CONFIRMACION
  cerrarConfirmacion(): void {
    this.mostrarConfirmacion = false;
    this.rolSeleccionado = null;
    this.accionSeleccionada = null;
  }

  // NUEVO ROL
  abrirNuevoRol(): void {
    this.mostrarNuevoRol = true;
  }

  cerrarNuevoRol(): void {
    this.mostrarNuevoRol = false;
  }

  // EDITAR ROL
  editarRol(rol: Roles): void {
    this.rolEditar = rol;
    this.mostrarEditar = true;
  }

  cerrarEditar(): void {
    this.mostrarEditar = false;
    this.rolEditar = null;
  }

  // ROLES PAGINADOS
  get rolesPaginados(): Roles[] {
    const inicio = (this.paginaActual - 1) * this.rolesPorPagina;
    const fin = inicio + this.rolesPorPagina;
    return this.rolesFiltrados.slice(inicio, fin);
  }

  // TOTAL PAGINAS
  get totalPaginas(): number {
    return Math.ceil(this.rolesFiltrados.length / this.rolesPorPagina);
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
}