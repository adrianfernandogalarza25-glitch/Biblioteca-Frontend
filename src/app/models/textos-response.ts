export interface TextosResponse {

  // TEXTO
  codt: number;
  titulo: string;
  resumen: string;
  isbn: string;
  edicion: number;
  fechapub: string;
  estado: number;

  // AREA
  coda: number;
  nombreArea: string;

  // EDITORIAL
  code: number;
  nombreEditorial: string;
}