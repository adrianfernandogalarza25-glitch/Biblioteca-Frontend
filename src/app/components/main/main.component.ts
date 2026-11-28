import { Component, OnDestroy, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { Subscription } from 'rxjs';

// ROLES
import { Roles } from '../../models/roles';
import { RolUsuService } from '../../services/rolusu.service';
import { RolesService } from '../../services/roles.service';

// MENUS
import { Menus } from '../../models/menus';
import { RolMeService } from '../../services/rolme.service';
import { MenusService } from '../../services/menus.service';

// PROCESOS
import { Procesos } from '../../models/procesos';
import { MeproService } from '../../services/mepro.service';

// FECHA
import { DatePipe, registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';

// MODAL LOGIN
import { LoginComponent } from '../login/login.component';

// USUARIOS
import { UsuariosService } from '../../services/usuarios.service';

// PERSONAS
import { PersonasService } from '../../services/personas.service';

registerLocaleData(localeEs);

@Component({
  selector: 'app-main.component',
  standalone: true,
  imports: [DatePipe, RouterOutlet, RouterLink, FormsModule, LoginComponent],
  templateUrl: './main.component.html'
})
export class MainComponent implements OnInit, OnDestroy {

  // VARIABLES
  login: string = 'Invitado';
  conectado: boolean = false;
  fotoUsuario: SafeUrl | string = '';
  private rawFotoUrl: string | null = null;
  errorMessage: string = '';
  fecha: string = '';

  // ROLES
  rolesUsuario: Roles[] = [];
  rolSeleccionado: number | null = null;

  // MENUS
  menusRol: Menus[] = [];

  // PROCESOS
  procesosPorMenu: { [codm: number]: Procesos[] } = {};

  // MODAL LOGIN
  mostrarLogin: boolean = false;

  // SUSCRIPCIONES
  private rolesSub?: Subscription;
  private menusSub?: Subscription;

  // CONSTRUCTOR
  constructor(
    private router: Router,
    private rolusu: RolUsuService,
    private rolesService: RolesService,
    private rolmeService: RolMeService,
    private menusService: MenusService,
    private meproService: MeproService,
    private usuariosService: UsuariosService,
    private personasService: PersonasService,
    private sanitizer: DomSanitizer,
    private cdr: ChangeDetectorRef
  ) {
    const token = localStorage.getItem('token');
    const loginGuardado = localStorage.getItem('login');
    const fechaGuardada = localStorage.getItem('fecha');

    if (token) {
      this.conectado = true;
      this.login = loginGuardado ?? 'Usuario';
      this.fecha = fechaGuardada ?? '';
    }
  }

  // INICIO
  ngOnInit(): void {
    if (this.conectado) {
      this.cargarFotoUsuario();
      this.cargarRolesUsuario();
    }

    if (this.router.url === '/main') {
      this.router.navigate(['/main/ejemplares-digitales']);
    }

    this.rolesSub = this.rolesService.rolesCambiados$.subscribe(() => {
      if (this.conectado) {
        this.recargarRolesActivos();
      }
    });

    this.menusSub = this.menusService.menusCambiados$.subscribe(() => {
      if (this.conectado && this.rolSeleccionado !== null) {
        this.cargarMenusPorRol(false);
      }
    });
  }

  ngOnDestroy(): void {
    this.liberarFotoAnterior();
    this.rolesSub?.unsubscribe();
    this.menusSub?.unsubscribe();
  }

  private liberarFotoAnterior(): void {
    if (this.rawFotoUrl) {
      URL.revokeObjectURL(this.rawFotoUrl);
      this.rawFotoUrl = null;
    }
  }

  private descargarFotoProtegida(nombreArchivo: string): void {
    this.personasService.obtenerFotoBlob(nombreArchivo).subscribe({
      next: (blob) => {
        this.liberarFotoAnterior();
        this.rawFotoUrl = URL.createObjectURL(blob);
        this.fotoUsuario = this.sanitizer.bypassSecurityTrustUrl(this.rawFotoUrl);
      },
      error: (error) => {
        console.error('Error al descargar la foto protegida:', error);
        this.liberarFotoAnterior();
        this.fotoUsuario = '';
      }
    });
  }

  // CERRAR SESION
  cerrarSesion(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('login');
    localStorage.removeItem('fecha');

    this.liberarFotoAnterior();
    this.fotoUsuario = '';
    this.conectado = false;
    this.login = 'Invitado';
    this.fecha = '';

    this.rolesUsuario = [];
    this.rolSeleccionado = null;
    this.menusRol = [];
    this.procesosPorMenu = {};

    this.router.navigate(['/main']);
  }

  // CONECTAR
  conectar(): void {
    this.mostrarLogin = true;
  }

  // CERRAR MODAL LOGIN
  cerrarModalLogin(): void {
    this.mostrarLogin = false;
  }

  // INICIAR SESION
  alIniciarSesion(): void {
    const loginGuardado = localStorage.getItem('login');
    const fechaGuardada = localStorage.getItem('fecha');

    this.login = loginGuardado ?? 'Usuario';
    this.fecha = fechaGuardada ?? '';
    this.conectado = true;
    this.mostrarLogin = false;

    this.rolesUsuario = [];
    this.rolSeleccionado = null;
    this.menusRol = [];
    this.procesosPorMenu = {};

    this.cargarFotoUsuario();
    this.cargarRolesUsuario();
    this.router.navigate(['/main/ejemplares-digitales']);
  }

  // CARGAR FOTO
  cargarFotoUsuario(): void {
    const login = localStorage.getItem('login');

    if (!login) {
      this.liberarFotoAnterior();
      this.fotoUsuario = '';
      return;
    }

    this.usuariosService.listarUsuarios().subscribe({
      next: (usuarios) => {
        const usuario: any = usuarios.find(u => u.login === login);
        const nombreFoto = usuario?.persona?.foto ?? usuario?.persona?.Foto;

        if (nombreFoto) {
          this.descargarFotoProtegida(nombreFoto);
        } else {
          this.liberarFotoAnterior();
          this.fotoUsuario = '';
        }
      },
      error: (error) => {
        console.error('Error al cargar foto del usuario:', error);
        this.liberarFotoAnterior();
        this.fotoUsuario = '';
      }
    });
  }

  // CAMBIAR FOTO
  modificarFoto(): void {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';

    input.onchange = (event: Event) => {
      const elemento = event.target as HTMLInputElement;
      const archivo = elemento.files?.[0];

      if (!archivo) {
        return;
      }

      if (!archivo.type.startsWith('image/')) {
        this.errorMessage = 'Selecciona una imagen valida.';
        return;
      }

      const login = localStorage.getItem('login');
      if (!login) {
        return;
      }

      this.usuariosService.listarUsuarios().subscribe({
        next: (usuarios) => {
          const usuario = usuarios.find(u => u.login === login);

          if (!usuario || !usuario.persona || usuario.persona.codper === undefined) {
            return;
          }

          const codper = usuario.persona.codper;

          this.personasService.subirFoto(codper, archivo).subscribe({
            next: (personaActualizada) => {
              if (personaActualizada.foto) {
                this.descargarFotoProtegida(personaActualizada.foto);
                window.dispatchEvent(new Event('fotoActualizada'));
              }
            },
            error: (error) => {
              console.error('Error al cambiar foto:', error);
            }
          });
        },
        error: (error) => {
          console.error('Error al buscar usuario:', error);
        }
      });
    };

    input.click();
  }

  // CARGAR ROLES
  cargarRolesUsuario(): void {
    const login = localStorage.getItem('login');
    if (!login) {
      return;
    }

    this.rolusu.listarRolesPorUsuario(login).subscribe({
      next: (datos) => {
        this.rolesUsuario = datos.filter(r => r.estado === 1);
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error al cargar roles:', error);
      }
    });
  }

  // RECARGAR ROLES ACTIVOS EN TIEMPO REAL
  recargarRolesActivos(): void {
    const login = localStorage.getItem('login');
    if (!login) {
      return;
    }

    this.rolusu.listarRolesPorUsuario(login).subscribe({
      next: (datos) => {
        this.rolesUsuario = datos.filter(r => r.estado === 1);

        if (this.rolSeleccionado !== null) {
          const sigueActivo = this.rolesUsuario.some(r => r.codr === this.rolSeleccionado);

          if (!sigueActivo) {
            this.rolSeleccionado = this.rolesUsuario.length > 0
              ? (this.rolesUsuario[0].codr ?? null)
              : null;
            this.menusRol = [];
            this.procesosPorMenu = {};
            this.router.navigate(['/main/ejemplares-digitales']);

            if (this.rolSeleccionado !== null) {
              this.cargarMenusPorRol(false);
            }
          }
        }

        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error al recargar roles:', error);
      }
    });
  }

  // CARGAR MENUS
  cargarMenusPorRol(redirigir: boolean = true): void {
    this.menusRol = [];
    this.procesosPorMenu = {};

    if (redirigir) {
      this.router.navigate(['/main/ejemplares-digitales']);
    }

    if (this.rolSeleccionado === null) {
      return;
    }

    this.rolmeService.listarMenusPorRol(this.rolSeleccionado).subscribe({
      next: (datos) => {
        this.menusRol = datos.filter(m => m.estado === 1);
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error al cargar menus:', error);
      }
    });
  }

  // CARGAR PROCESOS
  cargarProcesosPorMenu(codm: number): void {
    this.meproService.listarProcesosPorMenu(codm).subscribe({
      next: (datos) => {
        this.procesosPorMenu[codm] = datos.filter(p => p.estado === 1);
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error al cargar procesos:', error);
      }
    });
  }

  // FORMATEAR NOMBRE
  formatearNombre(nombre: string): string {
    return (
      nombre.charAt(0).toUpperCase()
      + nombre.slice(1).toLowerCase()
    );
  }
}