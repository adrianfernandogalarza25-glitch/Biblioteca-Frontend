import { Telefonos } from "./telefonos";

export interface Personas {

  codper?: number;

  nombre: string;
  ap: string | null;
  am: string | null;

  estado?: number;
  genero: string;

  tipoper: string;
  foto: string | null;

  datos: {
    ci: number;
  } | null;

  telefonos: Telefonos[];

}