import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { SettingsService } from '../../services/ajustes.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
})
export class Sidebar {
  nombre = '';
  moneda = '';

  constructor(private settingsService: SettingsService, private router: Router) {

    this.settingsService.settings$.subscribe(settings => {

      this.nombre = settings.nombre;
      this.moneda = settings.moneda;

    });

  }

  logout() {

    // borrar sesión
    localStorage.removeItem('user');
    localStorage.removeItem('token');

    // redirigir al login
    this.router.navigate(['/login']);

  }
}
