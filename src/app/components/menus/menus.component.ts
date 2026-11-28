import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Menus } from '../../models/menus';
import { MenusService } from '../../services/menus.service';

import { NuevoMenuComponent } from './child-components/nuevo-menu/nuevo-menu.component';
import { EditarMenuComponent } from './child-components/editar-menu/editar-menu.component';

@Component({
  selector: 'app-menus',
  standalone: true,
  imports: [FormsModule, NuevoMenuComponent, EditarMenuComponent],
  templateUrl: './menus.component.html'
})
export class MenusComponent implements OnInit {

  // MENUS
  menus: Menus[] = [];

  // FILTROS
  filtroNombre: string = '';
  busquedaNombre: string = '';
  estadoSeleccionado: string = 'ACTIVOS';

  // ACTIVAR / DESACTIVAR
  menuSeleccionado: Menus | null = null;
  accionSeleccionada: 'activar' | 'desactivar' | null = null;
  mostrarConfirmacion: boolean = false;

  // NUEVO MENU
  mostrarNuevoMenu: boolean = false;

  // EDITAR MENU
  menuEditar: Menus | null = null;
  mostrarEditar: boolean = false;

  // PAGINACION
  paginaActual: number = 1;
  menusPorPagina: number = 4;

  constructor(
    private menusService: MenusService,
    private cdr: ChangeDetectorRef
  ) {}

  // INICIO
  ngOnInit(): void {
    this.cargarMenus();
  }

  // CARGAR MENUS
  cargarMenus(): void {
    this.menusService
      .listarMenus()
      .subscribe({
        next: (datos) => {
          this.menus = [...datos].sort(
            (a, b) => (a.codm ?? 0) - (b.codm ?? 0)
          );

          if (this.paginaActual > this.totalPaginas && this.totalPaginas > 0) {
            this.paginaActual = this.totalPaginas;
          }

          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Error al cargar menús:', error);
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
  get menusFiltrados(): Menus[] {
    return this.menus.filter(menu => {
      const textoBusqueda = this.busquedaNombre.toLowerCase();

      const coincideNombre =
        menu.nombre.toLowerCase().includes(textoBusqueda);

      const coincideEstado =
        this.estadoSeleccionado === 'TODOS' ||
        (this.estadoSeleccionado === 'ACTIVOS' && menu.estado === 1) ||
        (this.estadoSeleccionado === 'BAJAS' && menu.estado === 0);

      return coincideNombre && coincideEstado;
    });
  }

  // ACTIVAR
  solicitarActivar(menu: Menus): void {
    this.menuSeleccionado = menu;
    this.accionSeleccionada = 'activar';
    this.mostrarConfirmacion = true;
  }

  // DESACTIVAR
  solicitarDesactivar(menu: Menus): void {
    this.menuSeleccionado = menu;
    this.accionSeleccionada = 'desactivar';
    this.mostrarConfirmacion = true;
  }

  // CONFIRMAR ACCION
  confirmarAccion(): void {
    if (!this.menuSeleccionado || !this.accionSeleccionada || this.menuSeleccionado.codm === undefined) {
      return;
    }

    const nuevoEstado = this.accionSeleccionada === 'activar' ? 1 : 0;

    const menuActualizado: Menus = {
      nombre: this.menuSeleccionado.nombre,
      estado: nuevoEstado
    };

    this.menusService
      .actualizarMenu(this.menuSeleccionado.codm, menuActualizado)
      .subscribe({
        next: () => {
          this.menusService.notificarCambioMenus(); // <-- Avisa al menú lateral de MainComponent
          this.cargarMenus();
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
    this.menuSeleccionado = null;
    this.accionSeleccionada = null;
  }

  // NUEVO MENU
  abrirNuevoMenu(): void {
    this.mostrarNuevoMenu = true;
  }

  cerrarNuevoMenu(): void {
    this.mostrarNuevoMenu = false;
  }

  // EDITAR MENU
  editarMenu(menu: Menus): void {
    this.menuEditar = menu;
    this.mostrarEditar = true;
  }

  cerrarEditar(): void {
    this.mostrarEditar = false;
    this.menuEditar = null;
  }

  // MENUS PAGINADOS
  get menusPaginados(): Menus[] {
    const inicio = (this.paginaActual - 1) * this.menusPorPagina;
    const fin = inicio + this.menusPorPagina;
    return this.menusFiltrados.slice(inicio, fin);
  }

  // TOTAL PAGINAS
  get totalPaginas(): number {
    return Math.ceil(this.menusFiltrados.length / this.menusPorPagina);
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