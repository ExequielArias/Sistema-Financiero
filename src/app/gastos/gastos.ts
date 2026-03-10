import { Component } from '@angular/core';
import { Sidebar } from '../dashboard/sidebar/sidebar';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DatePipe } from '@angular/common';
import { CategoriaService, Categoria } from '../services/categoria.service';
import { OnInit } from '@angular/core';
import { SettingsService } from '../services/ajustes.service';

@Component({
  selector: 'app-gastos',
  imports: [FormsModule, CommonModule, Sidebar, DatePipe],
  templateUrl: './gastos.html',
  styleUrl: './gastos.css',
})
export class Gastos implements OnInit {
  abrirModal = false;

  gastos: any[] = [];

  nuevoGasto = {
    monto: '',
    fuente: '',
    categoria: '',
    fecha: '',
    descripcion: ''
  };

  categorias: Categoria[] = [];

  moneda = '';

  constructor(private categoriaService: CategoriaService, private settingsService: SettingsService) {

    this.settingsService.settings$.subscribe(settings => {

      this.moneda = settings.moneda;

    });
  }

  ngOnInit() {

    this.categorias = this.categoriaService.obtenerCategorias();

  }

  get totalGastos() {
    return this.gastos.reduce((sum, expense) => sum + Number(expense.monto), 0);
  }

  openModal() {
    this.abrirModal = true;
  }

  cerrarModal() {
    this.abrirModal = false;
  }

  agregarGasto() {

    this.gastos.unshift({
      ...this.nuevoGasto
    });

    this.nuevoGasto = {
      monto: '',
      fuente: '',
      categoria: '',
      fecha: '',
      descripcion: ''
    };

    this.cerrarModal();
  }
}
