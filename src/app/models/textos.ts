export interface Textos {

  codt?: number;

  titulo: string;
  resumen: string;
  isbn: string;

  edicion: number | null;
  fechapub: string | null;

  estado?: number;

  area: {
    coda: number | null;
  };

  editorial: {
    code: number | null;
  };
}