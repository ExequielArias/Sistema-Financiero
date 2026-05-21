import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { Sidebar } from '../dashboard/sidebar/sidebar';
import { AppSettings, SettingsService } from '../services/ajustes.service';
import { AuthService } from '../services/auth.service';
import { UsuarioPerfil, UsuarioService } from '../services/usuario.service';

@Component({
  selector: 'app-ajustes',
  imports: [FormsModule, Sidebar, CommonModule],
  templateUrl: './ajustes.html',
  styleUrl: './ajustes.css'
})
export class Ajustes implements OnInit, OnDestroy {
  ajustes!: AppSettings;
  usuarioPerfil: UsuarioPerfil = { id: '', nombre_usuario: 'Usuario' };
  usuarioId = '';
  saving = false;
  successMessage = '';
  errorMessage = '';

  colores = [
    '#6366f1',
    '#8b5cf6',
    '#0ea5e9',
    '#14b8a6',
    '#10b981',
    '#f59e0b',
    '#f43f5e',
    '#ec4899',
    '#f97316',
    '#64748b'
  ];

  private destroy$ = new Subject<void>();

  constructor(
    private ajustesService: SettingsService,
    private usuarioService: UsuarioService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit() {
    this.authService.user$
      .pipe(takeUntil(this.destroy$))
      .subscribe(user => {
        if (user) {
          this.usuarioId = user.id;
        }
        this.cdr.markForCheck();
      });

    this.ajustesService.settings$
      .pipe(takeUntil(this.destroy$))
      .subscribe(settings => {
        this.ajustes = { ...settings };
        this.cdr.markForCheck();
      });

    this.usuarioService.usuarioPerfil$
      .pipe(takeUntil(this.destroy$))
      .subscribe(perfil => {
        if (perfil) {
          this.usuarioPerfil = { ...perfil };
        }
        this.cdr.markForCheck();
      });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  setTema(tema: string) {
    this.ajustes.tema = tema;
    this.ajustesService.previewSettings({ tema });
  }

  setColor(color: string) {
    this.ajustes.color = color;
    this.ajustesService.previewSettings({ color });
  }

  async guardarCambios() {
    this.successMessage = '';
    this.errorMessage = '';

    try {
      this.saving = true;
      if (this.usuarioId && this.usuarioPerfil.nombre_usuario.trim()) {
        await this.usuarioService.updateNombreUsuario(this.usuarioId, this.usuarioPerfil.nombre_usuario.trim());
      }
      await this.ajustesService.updateSettings(this.ajustes);
      this.successMessage = 'Cambios guardados correctamente.';
    } catch {
      this.errorMessage = 'No se pudieron guardar los cambios. Intenta nuevamente.';
    } finally {
      this.saving = false;
      this.cdr.detectChanges();
    }
  }
}