import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BehaviorSubject } from 'rxjs';
import { provideRouter } from '@angular/router';
import { Ingresos } from './ingresos';
import { AuthService } from '../services/auth.service';
import { CategoriaService } from '../services/categoria.service';
import { IngresosService } from '../services/ingresos.service';
import { SettingsService } from '../services/ajustes.service';
import { UsuarioService } from '../services/usuario.service';

describe('Ingresos', () => {
  let component: Ingresos;
  let fixture: ComponentFixture<Ingresos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Ingresos],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { user$: new BehaviorSubject(null), getCurrentUser: () => null, signOut: () => Promise.resolve() } },
        { provide: UsuarioService, useValue: { usuarioPerfil$: new BehaviorSubject(null) } },
        { provide: SettingsService, useValue: { settings$: new BehaviorSubject({ moneda: 'ARS', tema: 'oscuro', color: '#6366f1', id_usuario: 'user-1' }) } },
        { provide: CategoriaService, useValue: { categorias$: new BehaviorSubject([]) } },
        { provide: IngresosService, useValue: { ingresos$: new BehaviorSubject([]), totalIngresos: 0, agregarIngreso: () => Promise.resolve() } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Ingresos);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
