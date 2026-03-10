import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { SettingsService } from '../../services/ajustes.service';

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

  constructor(private settingsService: SettingsService) {

    this.settingsService.settings$.subscribe(settings => {

      this.nombre = settings.nombre;
      this.moneda = settings.moneda;

    });

  }
}
