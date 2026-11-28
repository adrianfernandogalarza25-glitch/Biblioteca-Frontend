export interface EscribenResponse {

  // TEXTO
  codt: number;
  titulo: string;

  // AUTOR
  coda: number;
  nombreAutor: string;
  apAutor: string | null;
  amAutor: string | null;
}