import {
  Component,
  Input,
  Output,
  EventEmitter
} from '@angular/core';

import { Autores } from '../../../../models/autores';

@Component({
  selector: 'app-detalle-autor',
  standalone: true,
  imports: [],
  templateUrl: './detalle-autor.component.html',
  styleUrl: './detalle-autor.component.css'
})
export class DetalleAutorComponent {

  // AUTOR
  @Input()
  autor: Autores | null = null;

  // MOSTRAR
  @Input()
  mostrar: boolean = false;

  // CERRAR
  @Output()
  cerrar = new EventEmitter<void>();

  // CERRAR MODAL
  cerrarModal(): void {
    this.cerrar.emit();
  }

  // GENERO
  generoAutor(): string {

    if (!this.autor) {
      return '';
    }

    if (this.autor.genero === 'M') {
      return 'Masculino';
    }

    if (this.autor.genero === 'F') {
      return 'Femenino';
    }

    return '';
  }

  // IMPRIMIR
  imprimir(): void {
    window.print();
  }
}