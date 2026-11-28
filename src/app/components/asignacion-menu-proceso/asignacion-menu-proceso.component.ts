import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Menus } from '../../models/menus';
import { Procesos } from '../../models/procesos';
import { MenusService } from '../../services/menus.service';
import { ProcesosService } from '../../services/procesos.service';
import { MeproService } from '../../services/mepro.service';

@Component({
  selector: 'app-asignacion-menu-proceso',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './asignacion-menu-proceso.component.html'
})
export class AsignacionMenuProcesoComponent implements OnInit {

  // LISTAS BASE
  menus: Menus[] = [];
  procesos: Procesos[] = [];

  // MENU SELECCIONADO Y SUS PROCESOS ASIGNADOS
  menuSeleccionado: Menus | null = null;
  procesosAsignadosIds = new Set<number>();
  guardandoCodp: { [codp: number]: boolean } = {};

  // FILTROS MENUS (SE EJECUTA AL PRESIONAR ENTER)
  filtroMenuInput: string = '';
  busquedaMenu: string = '';

  // FILTROS PROCESOS (SE EJECUTA AL PRESIONAR ENTER)
  filtroProcesoInput: string = '';
  busquedaProceso: string = '';
  filtroAsignacion: 'TODOS' | 'SI_ASIGNADOS' | 'NO_ASIGNADOS' = 'TODOS';

  // PAGINACION MENUS (10 ELEMENTOS)
  paginaMenusActual: number = 1;
  menusPorPagina: number = 10;

  // PAGINACION PROCESOS (10 ELEMENTOS)
  paginaProcesosActual: number = 1;
  procesosPorPagina: number = 10;

  // ERRORES
  mensajeError: string = '';

  constructor(
    private menusService: MenusService,
    private procesosService: ProcesosService,
    private meproService: MeproService
  ) {}

  ngOnInit(): void {
    this.cargarDatosIniciales();
  }

  cargarDatosIniciales(): void {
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

    this.procesosService.listarProcesos().subscribe({
      next: (datos) => {
        this.procesos = datos
          .filter(p => p.estado === 1)
          .sort((a, b) => (a.codp ?? 0) - (b.codp ?? 0));
      },
      error: (error) => {
        console.error('Error al cargar procesos:', error);
      }
    });
  }

  // FILTRAR MENUS AL PRESIONAR ENTER
  buscarMenus(): void {
    this.busquedaMenu = this.filtroMenuInput.trim().toLowerCase();
    this.paginaMenusActual = 1;
  }

  // FILTRAR PROCESOS AL PRESIONAR ENTER
  buscarProcesos(): void {
    this.busquedaProceso = this.filtroProcesoInput.trim().toLowerCase();
    this.paginaProcesosActual = 1;
  }

  // CAMBIO DE RADIO BUTTON (TODOS / SI ASIGNADOS / NO ASIGNADOS)
  cambiarFiltroAsignacion(): void {
    this.paginaProcesosActual = 1;
  }

  // SELECCIONAR MENU (RADIO BUTTON)
  seleccionarMenu(menu: Menus): void {
    if (menu.codm === undefined) {
      return;
    }

    this.mensajeError = '';
    this.menuSeleccionado = menu;
    this.paginaProcesosActual = 1;
    this.cargarProcesosAsignados(menu.codm);
  }

  // CARGAR PROCESOS ASIGNADOS AL MENU SELECCIONADO
  cargarProcesosAsignados(codm: number): void {
    this.meproService.listarProcesosPorMenu(codm).subscribe({
      next: (asignados) => {
        const ids = new Set<number>();
        for (const p of asignados) {
          if (p.codp !== undefined) {
            ids.add(p.codp);
          }
        }
        this.procesosAsignadosIds = ids;
      },
      error: (error) => {
        console.error('Error al cargar procesos del menú:', error);
      }
    });
  }

  // VERIFICAR SI UN PROCESO ESTA ASIGNADO
  estaAsignado(codp?: number): boolean {
    if (codp === undefined) {
      return false;
    }
    return this.procesosAsignadosIds.has(codp);
  }

  // MARCAR O DESMARCAR CHECKBOX (GUARDA INTERNAMENTE EN MEPRO)
  toggleProceso(proceso: Procesos, event: Event): void {
    if (!this.menuSeleccionado || this.menuSeleccionado.codm === undefined || proceso.codp === undefined) {
      return;
    }

    const codm = this.menuSeleccionado.codm;
    const codp = proceso.codp;
    const checkbox = event.target as HTMLInputElement;
    const marcar = checkbox.checked;

    this.mensajeError = '';
    this.guardandoCodp[codp] = true;

    if (marcar) {
      this.meproService.asignarProceso(codm, codp).subscribe({
        next: () => {
          const nuevoSet = new Set(this.procesosAsignadosIds);
          nuevoSet.add(codp);
          this.procesosAsignadosIds = nuevoSet;
          this.guardandoCodp[codp] = false;
        },
        error: () => {
          checkbox.checked = false;
          this.guardandoCodp[codp] = false;
          this.mensajeError = 'No se pudo asignar el proceso al menú.';
        }
      });
    } else {
      this.meproService.quitarProceso(codm, codp).subscribe({
        next: () => {
          const nuevoSet = new Set(this.procesosAsignadosIds);
          nuevoSet.delete(codp);
          this.procesosAsignadosIds = nuevoSet;
          this.guardandoCodp[codp] = false;
        },
        error: () => {
          checkbox.checked = true;
          this.guardandoCodp[codp] = false;
          this.mensajeError = 'No se pudo quitar el proceso del menú.';
        }
      });
    }
  }

  // MENUS FILTRADOS Y PAGINADOS
  get menusFiltrados(): Menus[] {
    if (!this.busquedaMenu) {
      return this.menus;
    }
    return this.menus.filter(m =>
      m.nombre.toLowerCase().includes(this.busquedaMenu)
    );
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

  // PROCESOS FILTRADOS Y PAGINADOS
  get procesosFiltrados(): Procesos[] {
    return this.procesos.filter(p => {
      const coincideNombre =
        !this.busquedaProceso ||
        p.nombre.toLowerCase().includes(this.busquedaProceso);

      const asignado = this.estaAsignado(p.codp);

      const coincideAsignacion =
        this.filtroAsignacion === 'TODOS' ||
        (this.filtroAsignacion === 'SI_ASIGNADOS' && asignado) ||
        (this.filtroAsignacion === 'NO_ASIGNADOS' && !asignado);

      return coincideNombre && coincideAsignacion;
    });
  }

  get procesosPaginados(): Procesos[] {
    const inicio = (this.paginaProcesosActual - 1) * this.procesosPorPagina;
    return this.procesosFiltrados.slice(inicio, inicio + this.procesosPorPagina);
  }

  get totalPaginasProcesos(): number {
    return Math.ceil(this.procesosFiltrados.length / this.procesosPorPagina);
  }

  get paginasProcesos(): number[] {
    return Array.from({ length: this.totalPaginasProcesos }, (_, i) => i + 1);
  }

  paginaAnteriorProcesos(): void {
    if (this.paginaProcesosActual > 1) {
      this.paginaProcesosActual--;
    }
  }

  paginaSiguienteProcesos(): void {
    if (this.paginaProcesosActual < this.totalPaginasProcesos) {
      this.paginaProcesosActual++;
    }
  }

  irPaginaProcesos(pagina: number): void {
    this.paginaProcesosActual = pagina;
  }
}