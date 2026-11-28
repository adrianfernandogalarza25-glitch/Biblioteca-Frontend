import { Roles } from './roles';

export interface RolUsu {

  id: {
    codr: number;
    login: string;
  };

  rol: Roles;

}