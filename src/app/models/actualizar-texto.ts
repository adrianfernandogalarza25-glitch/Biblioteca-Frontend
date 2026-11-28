export interface ActualizarTexto {

  // TEXTO
  titulo: string;
  resumen: string;
  isbn: string;
  edicion: number | null;
  fechapub: string | null;

  // AREA
  coda: number | null;

  // EDITORIAL
  code: number | null;

  // TIPO
  codtipo: number | null;

  // AUTORES
  autores: number[];
}