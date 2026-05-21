import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BehaviorSubject } from 'rxjs';
import { provideRouter } from '@angular/router';
import { Ajustes } from './ajustes';
import { AuthService } from '../services/auth.service';
import { SettingsService } from '../services/ajustes.service';
import { UsuarioService } from '../services/usuario.service';

describe('Ajustes', () => {
  let component: Ajustes;
  let fixture: ComponentFixture<Ajustes>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Ajustes],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { user$: new BehaviorSubject({ id: 'user-1', email: 'user@test.com' }), signOut: () => Promise.resolve() } },
        {
          provide: UsuarioService,
          useValue: {
            usuarioPerfil$: new BehaviorSubject({ id: 'user-1', nombre_usuario: 'Usuario' }),
            updateNombreUsuario: () => Promise.resolve()
          }
        },
        {
          provide: SettingsService,
          useValue: {
            settings$: new BehaviorSubject({ moneda: 'ARS', tema: 'oscuro', color: '#6366f1', id_usuario: 'user-1' }),
            updateSettings: () => Promise.resolve()
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Ajustes);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
