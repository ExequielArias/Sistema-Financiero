import { Component } from '@angular/core';
import { Sidebar } from '../dashboard/sidebar/sidebar';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DatePipe } from '@angular/common';
import { CategoriaService, Categoria } from '../services/categoria.service';
import { OnInit } from '@angular/core';
import { SettingsService } from '../services/ajustes.service';

@Component({
  selector: 'app-ingresos',
  imports: [Sidebar, FormsModule, CommonModule, DatePipe],
  templateUrl: './ingresos.html',
  styleUrl: './ingresos.css',
})
export class Ingresos implements OnInit {
  abrirModal = false;

  ingresos: any[] = [];

  nuevoIngreso = {
    monto: '',
    fuente: '',
    categoria: '',
    fecha: '',
    descripcion: ''
  };

  moneda = '';

  categorias: Categoria[] = [];

  constructor(private categoriaService: CategoriaService, private settingsService: SettingsService) 
  {
    this.settingsService.settings$.subscribe(settings => {

      this.moneda = settings.moneda;

    });
  }

  ngOnInit() {

    this.categorias = this.categoriaService.obtenerCategorias();

  }

  get totalIngresos() {
    return this.ingresos.reduce((sum, income) => sum + Number(income.monto), 0);
  }

  openModal() {
    this.abrirModal = true;
  }

  cerrarModal() {
    this.abrirModal = false;
  }

  agregarIngreso() {

    this.ingresos.unshift({
      ...this.nuevoIngreso
    });

    this.nuevoIngreso = {
      monto: '',
      fuente: '',
      categoria: '',
      fecha: '',
      descripcion: ''
    };

    this.cerrarModal();
  }
}
