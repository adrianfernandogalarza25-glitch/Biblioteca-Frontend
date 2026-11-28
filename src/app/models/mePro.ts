import { Menus } from "./menus";
import { Procesos } from "./procesos";

export interface MePro{

    id:{
        codm: number;
        codp: number;
    };

    menu: Menus;
    proceso: Procesos;
    
}