import { NgClass, NgIf } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Subject, combineLatest } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AuthService, User } from '../../services/auth.service';
import { SettingsService } from '../../services/ajustes.service';
import { UsuarioService } from '../../services/usuario.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, NgIf, NgClass],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
})
export class Sidebar implements OnInit, OnDestroy {
  nombre = 'Usuario';
  moneda = 'ARS';
  user: User | null = null;
  menuOpen = false;

  private destroy$ = new Subject<void>();

  constructor(
    private settingsService: SettingsService,
    private authService: AuthService,
    private usuarioService: UsuarioService,
    private router: Router
  ) { }

  ngOnInit() {
    combineLatest([
      this.authService.user$,
      this.usuarioService.usuarioPerfil$,
      this.settingsService.settings$
    ])
      .pipe(takeUntil(this.destroy$))
      .subscribe(([user, perfil, settings]) => {
        this.user = user;
        if (!user) {
          this.nombre = 'Usuario';
          this.moneda = 'ARS';
          return;
        }
        this.nombre = perfil?.nombre_usuario || 'Usuario';
        this.moneda = settings?.moneda || 'ARS';
      });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  toggleMenu() {
    this.menuOpen = !this.menuOpen;
  }

  closeMenu() {
    this.menuOpen = false;
  }

  async logout() {
    try {
      await this.authService.signOut();
      this.router.navigate(['/login']);
    } catch (error) {
      console.error('Error signing out:', error);
    }
  }
}