import { Routes } from '@angular/router';

import { MainComponent } from './components/main/main.component';
import { BusquedaEjemplaresDigitalesComponent } from './components/Busqueda-Ejemplares-Digitales/BusquedaEjemplaresDigitales.component';
import { PersonasComponent } from './components/personas/personas.component';
import { AreasComponent } from './components/areas/areas.component';
import { EditorialesComponent } from './components/editoriales/editoriales.component';
import { TiposComponent } from './components/tipos/tipos.component';
import { AutoresComponent } from './components/autores/autores.component';
import { TextosComponent } from './components/textos/textos.component';
import { EjemplaresComponent } from './components/ejemplares/ejemplares.component';
import { PrestamosComponent } from './components/prestamos/prestamos.component';
import { DevolucionesComponent } from './components/devoluciones/devoluciones.component';
import { AnulacionDevolucionesComponent } from './components/anulacionDevoluciones/anulacion-devoluciones.component';
import { RolesComponent } from './components/roles/roles.component';
import { MenusComponent } from './components/menus/menus.component';
import { AsignacionMenuProcesoComponent } from './components/asignacion-menu-proceso/asignacion-menu-proceso.component';
import { AsignacionRolMenuComponent } from './components/asignacion-rol-menu/asignacion-rol-menu.component';
import { AsignacionUsuarioRolComponent } from './components/asignacion-usuario-rol/asignacion-usuario-rol.component';
import { VisualizarEjemplarComponent } from './components/visualizar-ejemplar/visualizar-ejemplar.component';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [

  // INICIO
  {
    path: '',
    redirectTo: 'main',
    pathMatch: 'full'
  },

  // MAIN
  {
    path: 'main',
    component: MainComponent,
    canActivateChild: [authGuard],
    children: [

      // PRESENTACION / BUSQUEDA DE EJEMPLARES DIGITALES (POR DEFECTO)
      {
        path: 'ejemplares-digitales',
        component: BusquedaEjemplaresDigitalesComponent
      },
      {
        path: 'visualizar-ejemplar/:docum',
        component: VisualizarEjemplarComponent
      },

      // PERSONAS
      {
        path: 'personas',
        component: PersonasComponent
      },

      // AREAS
      {
        path: 'areas',
        component: AreasComponent
      },
      {
        path: 'editoriales',
        component: EditorialesComponent
      },
      {
        path: 'tipos',
        component: TiposComponent
      },
      {
        path: 'autores',
        component: AutoresComponent
      },
      {
        path: 'textos',
        component: TextosComponent
      },
      {
        path: 'ejemplares',
        component: EjemplaresComponent
      },
      {
        path: 'prestamos',
        component: PrestamosComponent
      },
      {
        path: 'devoluciones',
        component: DevolucionesComponent
      },
      {
        path: 'anulacionDeDevoluciones',
        component: AnulacionDevolucionesComponent
      },
      {
        path: 'roles',
        component: RolesComponent
      },
      {
        path: 'menus',
        component: MenusComponent
      },
      {
        path: 'gestionarprocesosaunmenu',
        component: AsignacionMenuProcesoComponent
      },
      {
        path: 'gestionarmenusaunrol',
        component: AsignacionRolMenuComponent
      },
      {
        path: 'gestionarrolesaunusuario',
        component: AsignacionUsuarioRolComponent
      }
    ]
  }

];