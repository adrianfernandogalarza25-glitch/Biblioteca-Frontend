import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Personas } from '../../../../models/personas';
import { SafeUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-detalle-persona',
  standalone: true,
  imports: [],
  templateUrl: './detalle-persona.component.html',
  styleUrl: './detalle-persona.component.css'
})
export class DetallePersonaComponent {

  // PERSONA
  @Input()
  persona: Personas | null = null;

  // MOSTRAR
  @Input()
  mostrar: boolean = false;

  @Input() fotoUrl: SafeUrl | null = null;

  // CERRAR
  @Output()
  cerrar = new EventEmitter<void>();

  // CERRAR MODAL
  cerrarModal(): void {
    this.cerrar.emit();
  }

  // TIPO PERSONAL
  tipoPersonal(): string {
    if (!this.persona) {
      return '';
    }

    if (this.persona.tipoper === 'A') {
      return 'Administrativo';
    }

    if (this.persona.tipoper === 'P') {
      return 'Publico';
    }

    return '';
  }

  // IMPRIMIR
  imprimir(): void {
    window.print();
  }
}