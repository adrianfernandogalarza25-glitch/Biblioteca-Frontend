export interface TipotexResponse {

  // TEXTO
  codt: number;
  titulo: string;

  // TIPO
  codtipo: number;
  nombreTipo: string;

  // DOCUMENTO
  docum?: string | null;
}