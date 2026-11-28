import { Roles } from './roles';
import { Menus } from './menus';

export interface RolMe {

  id: {
    codr: number;
    codm: number;
  };

  rol: Roles;
  menu: Menus;

}