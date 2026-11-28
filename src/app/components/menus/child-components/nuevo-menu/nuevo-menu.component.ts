import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Menus } from '../../../../models/menus';
import { MenusService } from '../../../../services/menus.service';

@Component({
  selector: 'app-nuevo-menu',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './nuevo-menu.component.html'
})
export class NuevoMenuComponent {

  @Input() mostrar: boolean = false;
  @Output() cerrar = new EventEmitter<void>();
  @Output() creado = new EventEmitter<void>();

  nombre: string = '';
  errorNombre: string = '';

  constructor(
    private menusService: MenusService
  ) {}

  guardar(): void {
    this.errorNombre = '';

    const nuevoMenu: Menus = {
      nombre: this.nombre
    };

    this.menusService.crearMenu(nuevoMenu).subscribe({
      next: () => {
        this.nombre = '';
        this.creado.emit();
        this.cerrar.emit();
      },
      error: (error) => {
        this.errorNombre =
          error?.error?.errores?.nombre ||
          error?.error?.nombre ||
          error?.error?.message ||
          'No se pudo registrar el menú.';
      }
    });
  }

  cancelar(): void {
    this.nombre = '';
    this.errorNombre = '';
    this.cerrar.emit();
  }
}