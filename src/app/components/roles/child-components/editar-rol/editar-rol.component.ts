import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Roles } from '../../../../models/roles';
import { RolesService } from '../../../../services/roles.service';

@Component({
  selector: 'app-editar-rol',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './editar-rol.component.html'
})
export class EditarRolComponent implements OnChanges {

  @Input() mostrar: boolean = false;
  @Input() rol: Roles | null = null;
  @Output() cerrar = new EventEmitter<void>();
  @Output() actualizado = new EventEmitter<void>();

  nombre: string = '';
  errorNombre: string = '';
  mostrarConfirmacion: boolean = false;

  constructor(
    private rolesService: RolesService
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['rol'] && this.rol) {
      this.nombre = this.rol.nombre;
      this.errorNombre = '';
      this.mostrarConfirmacion = false;
    }
  }

  solicitarGuardar(): void {
    this.errorNombre = '';

    if (!this.nombre || !this.nombre.trim()) {
      this.errorNombre = 'Debe ingresar el nombre del rol.';
      return;
    }

    this.mostrarConfirmacion = true;
  }

  cancelarConfirmacion(): void {
    this.mostrarConfirmacion = false;
  }

  confirmarGuardar(): void {
    if (!this.rol || this.rol.codr === undefined) {
      return;
    }

    this.errorNombre = '';

    const rolActualizado: Roles = {
      nombre: this.nombre
    };

    this.rolesService.actualizarRol(this.rol.codr, rolActualizado).subscribe({
      next: () => {
        this.rolesService.notificarCambioRoles(); // <-- Actualiza el nombre en la barra superior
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
          'No se pudo actualizar el rol.';
      }
    });
  }

  cancelar(): void {
    this.errorNombre = '';
    this.mostrarConfirmacion = false;
    this.cerrar.emit();
  }
}