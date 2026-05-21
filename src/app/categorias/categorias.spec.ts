import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BehaviorSubject } from 'rxjs';
import { provideRouter } from '@angular/router';
import { Categorias } from './categorias';
import { AuthService } from '../services/auth.service';
import { CategoriaService } from '../services/categoria.service';
import { SettingsService } from '../services/ajustes.service';
import { UsuarioService } from '../services/usuario.service';

describe('Categorias', () => {
  let component: Categorias;
  let fixture: ComponentFixture<Categorias>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Categorias],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { user$: new BehaviorSubject(null), signOut: () => Promise.resolve() } },
        { provide: UsuarioService, useValue: { usuarioPerfil$: new BehaviorSubject(null) } },
        { provide: SettingsService, useValue: { settings$: new BehaviorSubject({ moneda: 'ARS', tema: 'oscuro', color: '#6366f1', id_usuario: 'user-1' }) } },
        {
          provide: CategoriaService,
          useValue: {
            categorias$: new BehaviorSubject([]),
            agregarCategoria: () => Promise.resolve(),
            editarCategoria: () => Promise.resolve(),
            eliminarCategoria: () => Promise.resolve()
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Categorias);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
