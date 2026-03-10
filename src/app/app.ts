import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SettingsService } from './services/ajustes.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './app.html'
})
export class App {

  constructor(private settingsService: SettingsService) {

    this.settingsService.settings$.subscribe(settings => {

      // COLOR
      document.documentElement.style.setProperty(
        '--accent-color',
        settings.color
      );

      // TEMA
      document.documentElement.classList.remove('dark');

      if (settings.tema === 'oscuro') {
        document.documentElement.classList.add('dark');
      }

    });

  }

}