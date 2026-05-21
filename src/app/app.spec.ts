import { TestBed } from '@angular/core/testing';
import { BehaviorSubject } from 'rxjs';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { SettingsService } from './services/ajustes.service';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([]),
        {
          provide: SettingsService,
          useValue: {
            settings$: new BehaviorSubject({
              moneda: 'ARS',
              tema: 'oscuro',
              color: '#6366f1',
              id_usuario: 'user-1'
            })
          }
        }
      ]
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });
});
