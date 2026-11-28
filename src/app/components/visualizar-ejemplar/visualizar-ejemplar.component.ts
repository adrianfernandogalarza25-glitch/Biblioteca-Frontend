import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

import { TextosService } from '../../services/textos.service';

@Component({
  selector: 'app-visualizar-ejemplar',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './visualizar-ejemplar.component.html'
})
export class VisualizarEjemplarComponent implements OnInit, OnDestroy {

  tituloEjemplar: string = '';
  pdfUrl: SafeResourceUrl | null = null;
  private rawObjectUrl: string | null = null;

  cargando: boolean = true;
  mensajeError: string = '';

  constructor(
    private route: ActivatedRoute,
    private textosService: TextosService,
    private sanitizer: DomSanitizer
  ) {}

  ngOnInit(): void {
    const stateTitulo = history.state?.titulo;
    if (stateTitulo) {
      this.tituloEjemplar = stateTitulo;
    }

    const docum = this.route.snapshot.paramMap.get('docum');
    if (!docum) {
      this.cargando = false;
      this.mensajeError = 'No se especificó el documento digital a visualizar.';
      return;
    }

    this.cargarDocumento(docum);
  }

  cargarDocumento(nombreArchivo: string): void {
    this.cargando = true;
    this.mensajeError = '';

    this.textosService.obtenerDocumentoBlob(nombreArchivo).subscribe({
      next: (blob) => {
        this.liberarUrlAnterior();
        this.rawObjectUrl = URL.createObjectURL(blob);
        this.pdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.rawObjectUrl);
        this.cargando = false;
      },
      error: (error) => {
        console.error('Error al cargar el ejemplar digital:', error);
        this.cargando = false;
        this.mensajeError = 'No se pudo cargar el ejemplar digital.';
      }
    });
  }

  private liberarUrlAnterior(): void {
    if (this.rawObjectUrl) {
      URL.revokeObjectURL(this.rawObjectUrl);
      this.rawObjectUrl = null;
    }
  }

  ngOnDestroy(): void {
    this.liberarUrlAnterior();
  }
}