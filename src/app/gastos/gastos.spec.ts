import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BehaviorSubject } from 'rxjs';
import { provideRouter } from '@angular/router';
import { Gastos } from './gastos';
import { AuthService } from '../services/auth.service';
import { CategoriaService } from '../services/categoria.service';
import { GastosService } from '../services/gastos.service';
import { SettingsService } from '../services/ajustes.service';
import { UsuarioService } from '../services/usuario.service';

describe('Gastos', () => {
  let component: Gastos;
  let fixture: ComponentFixture<Gastos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Gastos],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { user$: new BehaviorSubject(null), getCurrentUser: () => null, signOut: () => Promise.resolve() } },
        { provide: UsuarioService, useValue: { usuarioPerfil$: new BehaviorSubject(null) } },
        { provide: SettingsService, useValue: { settings$: new BehaviorSubject({ moneda: 'ARS', tema: 'oscuro', color: '#6366f1', id_usuario: 'user-1' }) } },
        { provide: CategoriaService, useValue: { categorias$: new BehaviorSubject([]) } },
        { provide: GastosService, useValue: { gastos$: new BehaviorSubject([]), totalGastos: 0, agregarGasto: () => Promise.resolve() } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Gastos);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
