import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Roles } from '../../models/roles';
import { UsuariosService } from '../../services/usuarios.service';
import { RolesService } from '../../services/roles.service';
import { RolUsuService } from '../../services/rolusu.service';

@Component({
  selector: 'app-asignacion-usuario-rol',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './asignacion-usuario-rol.component.html'
})
export class AsignacionUsuarioRolComponent implements OnInit {

  // LISTAS BASE
  usuarios: any[] = [];
  roles: Roles[] = [];

  // USUARIO SELECCIONADO Y SUS ROLES ASIGNADOS
  usuarioSeleccionado: any | null = null;
  rolesAsignadosIds = new Set<number>();
  guardandoCodr: { [codr: number]: boolean } = {};

  // FILTROS USUARIOS (SE EJECUTA AL PRESIONAR ENTER)
  filtroUsuarioInput: string = '';
  busquedaUsuario: string = '';

  // FILTROS ROLES (SE EJECUTA AL PRESIONAR ENTER)
  filtroRolInput: string = '';
  busquedaRol: string = '';
  filtroAsignacion: 'TODOS' | 'SI_ASIGNADOS' | 'NO_ASIGNADOS' = 'TODOS';

  // PAGINACION USUARIOS (10 ELEMENTOS)
  paginaUsuariosActual: number = 1;
  usuariosPorPagina: number = 10;

  // PAGINACION ROLES (10 ELEMENTOS)
  paginaRolesActual: number = 1;
  rolesPorPagina: number = 10;

  // ERRORES
  mensajeError: string = '';

  constructor(
    private usuariosService: UsuariosService,
    private rolesService: RolesService,
    private rolUsuService: RolUsuService
  ) {}

  ngOnInit(): void {
    this.cargarDatosIniciales();
  }

  cargarDatosIniciales(): void {
    this.usuariosService.listarUsuarios().subscribe({
      next: (datos) => {
        this.usuarios = datos
          .filter(u => u.estado === 1)
          .sort((a, b) => (a.login ?? '').localeCompare(b.login ?? ''));
      },
      error: (error) => {
        console.error('Error al cargar usuarios:', error);
      }
    });

    this.rolesService.listarRoles().subscribe({
      next: (datos) => {
        this.roles = datos
          .filter(r => r.estado === 1)
          .sort((a, b) => (a.codr ?? 0) - (b.codr ?? 0));
      },
      error: (error) => {
        console.error('Error al cargar roles:', error);
      }
    });
  }

  // FORMATEAR TEXTO VISIBLE DEL USUARIO (LOGIN + PERSONA)
  obtenerEtiquetaUsuario(usuario: any): string {
    if (!usuario) {
      return '';
    }
    const p = usuario.persona;
    if (!p) {
      return usuario.login;
    }
    const nombreCompleto = [p.nombre, p.ap, p.am]
      .filter((parte: string) => parte && parte.trim().length > 0)
      .join(' ');

    return nombreCompleto
      ? `${usuario.login} - ${nombreCompleto}`
      : usuario.login;
  }

  // FILTRAR USUARIOS AL PRESIONAR ENTER
  buscarUsuarios(): void {
    this.busquedaUsuario = this.filtroUsuarioInput.trim().toLowerCase();
    this.paginaUsuariosActual = 1;
  }

  // FILTRAR ROLES AL PRESIONAR ENTER
  buscarRoles(): void {
    this.busquedaRol = this.filtroRolInput.trim().toLowerCase();
    this.paginaRolesActual = 1;
  }

  // CAMBIO DE RADIO BUTTON (TODOS / SI ASIGNADOS / NO ASIGNADOS)
  cambiarFiltroAsignacion(): void {
    this.paginaRolesActual = 1;
  }

  // SELECCIONAR USUARIO (RADIO BUTTON)
  seleccionarUsuario(usuario: any): void {
    if (!usuario || !usuario.login) {
      return;
    }

    this.mensajeError = '';
    this.usuarioSeleccionado = usuario;
    this.paginaRolesActual = 1;
    this.cargarRolesAsignados(usuario.login);
  }

  // CARGAR ROLES ASIGNADOS AL USUARIO SELECCIONADO
  cargarRolesAsignados(login: string): void {
    this.rolUsuService.listarRolesPorUsuario(login).subscribe({
      next: (asignados) => {
        const ids = new Set<number>();
        for (const r of asignados) {
          if (r.codr !== undefined) {
            ids.add(r.codr);
          }
        }
        this.rolesAsignadosIds = ids;
      },
      error: (error) => {
        console.error('Error al cargar roles del usuario:', error);
      }
    });
  }

  // VERIFICAR SI UN ROL ESTA ASIGNADO
  estaAsignado(codr?: number): boolean {
    if (codr === undefined) {
      return false;
    }
    return this.rolesAsignadosIds.has(codr);
  }

  // MARCAR O DESMARCAR CHECKBOX (GUARDA INTERNAMENTE EN ROLUSU)
  toggleRol(rol: Roles, event: Event): void {
    if (!this.usuarioSeleccionado || !this.usuarioSeleccionado.login || rol.codr === undefined) {
      return;
    }

    const login = this.usuarioSeleccionado.login;
    const codr = rol.codr;
    const checkbox = event.target as HTMLInputElement;
    const marcar = checkbox.checked;

    this.mensajeError = '';
    this.guardandoCodr[codr] = true;

    if (marcar) {
      this.rolUsuService.asignarRol(login, codr).subscribe({
        next: () => {
          const nuevoSet = new Set(this.rolesAsignadosIds);
          nuevoSet.add(codr);
          this.rolesAsignadosIds = nuevoSet;
          this.guardandoCodr[codr] = false;
        },
        error: () => {
          checkbox.checked = false;
          this.guardandoCodr[codr] = false;
          this.mensajeError = 'No se pudo asignar el rol al usuario.';
        }
      });
    } else {
      this.rolUsuService.quitarRol(login, codr).subscribe({
        next: () => {
          const nuevoSet = new Set(this.rolesAsignadosIds);
          nuevoSet.delete(codr);
          this.rolesAsignadosIds = nuevoSet;
          this.guardandoCodr[codr] = false;
        },
        error: () => {
          checkbox.checked = true;
          this.guardandoCodr[codr] = false;
          this.mensajeError = 'No se pudo quitar el rol del usuario.';
        }
      });
    }
  }

  // USUARIOS FILTRADOS Y PAGINADOS
  get usuariosFiltrados(): any[] {
    if (!this.busquedaUsuario) {
      return this.usuarios;
    }
    return this.usuarios.filter(u =>
      this.obtenerEtiquetaUsuario(u).toLowerCase().includes(this.busquedaUsuario)
    );
  }

  get usuariosPaginados(): any[] {
    const inicio = (this.paginaUsuariosActual - 1) * this.usuariosPorPagina;
    return this.usuariosFiltrados.slice(inicio, inicio + this.usuariosPorPagina);
  }

  get totalPaginasUsuarios(): number {
    return Math.ceil(this.usuariosFiltrados.length / this.usuariosPorPagina);
  }

  get paginasUsuarios(): number[] {
    return Array.from({ length: this.totalPaginasUsuarios }, (_, i) => i + 1);
  }

  paginaAnteriorUsuarios(): void {
    if (this.paginaUsuariosActual > 1) {
      this.paginaUsuariosActual--;
    }
  }

  paginaSiguienteUsuarios(): void {
    if (this.paginaUsuariosActual < this.totalPaginasUsuarios) {
      this.paginaUsuariosActual++;
    }
  }

  irPaginaUsuarios(pagina: number): void {
    this.paginaUsuariosActual = pagina;
  }

  // ROLES FILTRADOS Y PAGINADOS
  get rolesFiltrados(): Roles[] {
    return this.roles.filter(r => {
      const coincideNombre =
        !this.busquedaRol ||
        r.nombre.toLowerCase().includes(this.busquedaRol);

      const asignado = this.estaAsignado(r.codr);

      const coincideAsignacion =
        this.filtroAsignacion === 'TODOS' ||
        (this.filtroAsignacion === 'SI_ASIGNADOS' && asignado) ||
        (this.filtroAsignacion === 'NO_ASIGNADOS' && !asignado);

      return coincideNombre && coincideAsignacion;
    });
  }

  get rolesPaginados(): Roles[] {
    const inicio = (this.paginaRolesActual - 1) * this.rolesPorPagina;
    return this.rolesFiltrados.slice(inicio, inicio + this.rolesPorPagina);
  }

  get totalPaginasRoles(): number {
    return Math.ceil(this.rolesFiltrados.length / this.rolesPorPagina);
  }

  get paginasRoles(): number[] {
    return Array.from({ length: this.totalPaginasRoles }, (_, i) => i + 1);
  }

  paginaAnteriorRoles(): void {
    if (this.paginaRolesActual > 1) {
      this.paginaRolesActual--;
    }
  }

  paginaSiguienteRoles(): void {
    if (this.paginaRolesActual < this.totalPaginasRoles) {
      this.paginaRolesActual++;
    }
  }

  irPaginaRoles(pagina: number): void {
    this.paginaRolesActual = pagina;
  }
}