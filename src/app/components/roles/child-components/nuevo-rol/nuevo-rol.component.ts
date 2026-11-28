import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Roles } from '../../../../models/roles';
import { RolesService } from '../../../../services/roles.service';

@Component({
  selector: 'app-nuevo-rol',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './nuevo-rol.component.html'
})
export class NuevoRolComponent {

  @Input() mostrar: boolean = false;
  @Output() cerrar = new EventEmitter<void>();
  @Output() creado = new EventEmitter<void>();

  nombre: string = '';
  errorNombre: string = '';

  constructor(
    private rolesService: RolesService
  ) {}

  guardar(): void {
    this.errorNombre = '';

    const nuevoRol: Roles = {
      nombre: this.nombre
    };

    this.rolesService.crearRol(nuevoRol).subscribe({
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
          'No se pudo registrar el rol.';
      }
    });
  }

  cancelar(): void {
    this.nombre = '';
    this.errorNombre = '';
    this.cerrar.emit();
  }
}