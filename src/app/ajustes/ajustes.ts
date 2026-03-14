import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Sidebar } from '../dashboard/sidebar/sidebar';
import { CommonModule } from '@angular/common';
import { SettingsService } from '../services/ajustes.service';
import { AppSettings } from '../services/ajustes.service';

@Component({
  selector: 'app-ajustes',
  imports: [FormsModule, Sidebar, CommonModule],
  templateUrl: './ajustes.html',
  styleUrl: './ajustes.css'
})

export class Ajustes {

  ajustes!: AppSettings;

  constructor(private ajustesService: SettingsService) {
    this.ajustesService.settings$.subscribe(settings => {
      this.ajustes = { ...settings };
    });
  }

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

  setTema(tema: string) {

    this.ajustes.tema = tema;

  }

  setColor(color: string) {

    this.ajustes.color = color;

  }

  async guardarCambios() {
    await this.ajustesService.updateSettings(this.ajustes);
  }

}