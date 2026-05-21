import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BehaviorSubject } from 'rxjs';
import { provideRouter } from '@angular/router';
import { Dashboard } from './dashboard';
import { AuthService } from '../services/auth.service';
import { SettingsService } from '../services/ajustes.service';
import { UsuarioService } from '../services/usuario.service';
import { IngresosService } from '../services/ingresos.service';
import { GastosService } from '../services/gastos.service';
import { CategoriaService } from '../services/categoria.service';

describe('Dashboard', () => {
  let component: Dashboard;
  let fixture: ComponentFixture<Dashboard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { user$: new BehaviorSubject(null), signOut: () => Promise.resolve() } },
        { provide: UsuarioService, useValue: { usuarioPerfil$: new BehaviorSubject(null) } },
        { provide: SettingsService, useValue: { settings$: new BehaviorSubject({ moneda: 'ARS', tema: 'oscuro', color: '#6366f1', id_usuario: 'user-1' }) } },
        { provide: IngresosService, useValue: { ingresos$: new BehaviorSubject([]), totalIngresos: 0 } },
        { provide: GastosService, useValue: { gastos$: new BehaviorSubject([]), totalGastos: 0 } },
        { provide: CategoriaService, useValue: { categorias$: new BehaviorSubject([]) } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Dashboard);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
