import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Menus } from '../../../../models/menus';
import { MenusService } from '../../../../services/menus.service';

@Component({
  selector: 'app-editar-menu',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './editar-menu.component.html'
})
export class EditarMenuComponent implements OnChanges {

  @Input() mostrar: boolean = false;
  @Input() menu: Menus | null = null;
  @Output() cerrar = new EventEmitter<void>();
  @Output() actualizado = new EventEmitter<void>();

  nombre: string = '';
  errorNombre: string = '';
  mostrarConfirmacion: boolean = false;

  constructor(
    private menusService: MenusService
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['menu'] && this.menu) {
      this.nombre = this.menu.nombre;
      this.errorNombre = '';
      this.mostrarConfirmacion = false;
    }
  }

  solicitarGuardar(): void {
    this.errorNombre = '';

    if (!this.nombre || !this.nombre.trim()) {
      this.errorNombre = 'Debe ingresar el nombre del menú.';
      return;
    }

    this.mostrarConfirmacion = true;
  }

  cancelarConfirmacion(): void {
    this.mostrarConfirmacion = false;
  }

  confirmarGuardar(): void {
    if (!this.menu || this.menu.codm === undefined) {
      return;
    }

    this.errorNombre = '';

    const menuActualizado: Menus = {
      nombre: this.nombre
    };

    this.menusService.actualizarMenu(this.menu.codm, menuActualizado).subscribe({
      next: () => {
        this.menusService.notificarCambioMenus(); // <-- Actualiza el nombre en el menú lateral al instante
        this.mostrarConfirmacion = false;
        this.actualizado.emit();
        this.cerrar.emit();
      },
      error: (error) => {
        this.mostrarConfirmacion = false;
        this.errorNombre =
          error?.error?.errores?.nombre ||
          error?.error?.nombre ||
          error?.error?.message ||
          'No se pudo actualizar el menú.';
      }
    });
  }

  cancelar(): void {
    this.errorNombre = '';
    this.mostrarConfirmacion = false;
    this.cerrar.emit();
  }
}