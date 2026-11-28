export interface MprestamoResponse {
  codp: number;
  ci: number;
  login: string;

  nombre: string;
  ap: string | null;
  am: string | null;
  nombreUsuario: string;

  fecha: string;
  fini: string;
  ffin: string;

  tipopres: number;
  estado: number;
}