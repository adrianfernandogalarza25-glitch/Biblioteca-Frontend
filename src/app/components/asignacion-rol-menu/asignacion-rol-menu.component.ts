import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Roles } from '../../models/roles';
import { Menus } from '../../models/menus';
import { RolesService } from '../../services/roles.service';
import { MenusService } from '../../services/menus.service';
import { RolMeService } from '../../services/rolme.service';

@Component({
  selector: 'app-asignacion-rol-menu',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './asignacion-rol-menu.component.html'
})
export class AsignacionRolMenuComponent implements OnInit {

  // LISTAS BASE
  roles: Roles[] = [];
  menus: Menus[] = [];

  // ROL SELECCIONADO Y SUS MENUS ASIGNADOS
  rolSeleccionado: Roles | null = null;
  menusAsignadosIds = new Set<number>();
  guardandoCodm: { [codm: number]: boolean } = {};

  // FILTROS ROLES (SE EJECUTA AL PRESIONAR ENTER)
  filtroRolInput: string = '';
  busquedaRol: string = '';

  // FILTROS MENUS (SE EJECUTA AL PRESIONAR ENTER)
  filtroMenuInput: string = '';
  busquedaMenu: string = '';
  filtroAsignacion: 'TODOS' | 'SI_ASIGNADOS' | 'NO_ASIGNADOS' = 'TODOS';

  // PAGINACION ROLES (10 ELEMENTOS)
  paginaRolesActual: number = 1;
  rolesPorPagina: number = 10;

  // PAGINACION MENUS (10 ELEMENTOS)
  paginaMenusActual: number = 1;
  menusPorPagina: number = 10;

  // ERRORES
  mensajeError: string = '';

  constructor(
    private rolesService: RolesService,
    private menusService: MenusService,
    private rolMeService: RolMeService
  ) {}

  ngOnInit(): void {
    this.cargarDatosIniciales();
  }

  cargarDatosIniciales(): void {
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

    this.menusService.listarMenus().subscribe({
      next: (datos) => {
        this.menus = datos
          .filter(m => m.estado === 1)
          .sort((a, b) => (a.codm ?? 0) - (b.codm ?? 0));
      },
      error: (error) => {
        console.error('Error al cargar menús:', error);
      }
    });
  }

  // FILTRAR ROLES AL PRESIONAR ENTER
  buscarRoles(): void {
    this.busquedaRol = this.filtroRolInput.trim().toLowerCase();
    this.paginaRolesActual = 1;
  }

  // FILTRAR MENUS AL PRESIONAR ENTER
  buscarMenus(): void {
    this.busquedaMenu = this.filtroMenuInput.trim().toLowerCase();
    this.paginaMenusActual = 1;
  }

  // CAMBIO DE RADIO BUTTON (TODOS / SI ASIGNADOS / NO ASIGNADOS)
  cambiarFiltroAsignacion(): void {
    this.paginaMenusActual = 1;
  }

  // SELECCIONAR ROL (RADIO BUTTON)
  seleccionarRol(rol: Roles): void {
    if (rol.codr === undefined) {
      return;
    }

    this.mensajeError = '';
    this.rolSeleccionado = rol;
    this.paginaMenusActual = 1;
    this.cargarMenusAsignados(rol.codr);
  }

  // CARGAR MENUS ASIGNADOS AL ROL SELECCIONADO
  cargarMenusAsignados(codr: number): void {
    this.rolMeService.listarMenusPorRol(codr).subscribe({
      next: (asignados) => {
        const ids = new Set<number>();
        for (const m of asignados) {
          if (m.codm !== undefined) {
            ids.add(m.codm);
          }
        }
        this.menusAsignadosIds = ids;
      },
      error: (error) => {
        console.error('Error al cargar menús del rol:', error);
      }
    });
  }

  // VERIFICAR SI UN MENU ESTA ASIGNADO
  estaAsignado(codm?: number): boolean {
    if (codm === undefined) {
      return false;
    }
    return this.menusAsignadosIds.has(codm);
  }

  // MARCAR O DESMARCAR CHECKBOX (GUARDA INTERNAMENTE EN ROLME)
  toggleMenu(menu: Menus, event: Event): void {
    if (!this.rolSeleccionado || this.rolSeleccionado.codr === undefined || menu.codm === undefined) {
      return;
    }

    const codr = this.rolSeleccionado.codr;
    const codm = menu.codm;
    const checkbox = event.target as HTMLInputElement;
    const marcar = checkbox.checked;

    this.mensajeError = '';
    this.guardandoCodm[codm] = true;

    if (marcar) {
      this.rolMeService.asignarMenu(codr, codm).subscribe({
        next: () => {
          const nuevoSet = new Set(this.menusAsignadosIds);
          nuevoSet.add(codm);
          this.menusAsignadosIds = nuevoSet;
          this.guardandoCodm[codm] = false;
        },
        error: () => {
          checkbox.checked = false;
          this.guardandoCodm[codm] = false;
          this.mensajeError = 'No se pudo asignar el menú al rol.';
        }
      });
    } else {
      this.rolMeService.quitarMenu(codr, codm).subscribe({
        next: () => {
          const nuevoSet = new Set(this.menusAsignadosIds);
          nuevoSet.delete(codm);
          this.menusAsignadosIds = nuevoSet;
          this.guardandoCodm[codm] = false;
        },
        error: () => {
          checkbox.checked = true;
          this.guardandoCodm[codm] = false;
          this.mensajeError = 'No se pudo quitar el menú del rol.';
        }
      });
    }
  }

  // ROLES FILTRADOS Y PAGINADOS
  get rolesFiltrados(): Roles[] {
    if (!this.busquedaRol) {
      return this.roles;
    }
    return this.roles.filter(r =>
      r.nombre.toLowerCase().includes(this.busquedaRol)
    );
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

  // MENUS FILTRADOS Y PAGINADOS
  get menusFiltrados(): Menus[] {
    return this.menus.filter(m => {
      const coincideNombre =
        !this.busquedaMenu ||
        m.nombre.toLowerCase().includes(this.busquedaMenu);

      const asignado = this.estaAsignado(m.codm);

      const coincideAsignacion =
        this.filtroAsignacion === 'TODOS' ||
        (this.filtroAsignacion === 'SI_ASIGNADOS' && asignado) ||
        (this.filtroAsignacion === 'NO_ASIGNADOS' && !asignado);

      return coincideNombre && coincideAsignacion;
    });
  }

  get menusPaginados(): Menus[] {
    const inicio = (this.paginaMenusActual - 1) * this.menusPorPagina;
    return this.menusFiltrados.slice(inicio, inicio + this.menusPorPagina);
  }

  get totalPaginasMenus(): number {
    return Math.ceil(this.menusFiltrados.length / this.menusPorPagina);
  }

  get paginasMenus(): number[] {
    return Array.from({ length: this.totalPaginasMenus }, (_, i) => i + 1);
  }

  paginaAnteriorMenus(): void {
    if (this.paginaMenusActual > 1) {
      this.paginaMenusActual--;
    }
  }

  paginaSiguienteMenus(): void {
    if (this.paginaMenusActual < this.totalPaginasMenus) {
      this.paginaMenusActual++;
    }
  }

  irPaginaMenus(pagina: number): void {
    this.paginaMenusActual = pagina;
  }
}