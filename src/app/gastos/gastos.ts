import { Component } from '@angular/core';
import { Sidebar } from '../dashboard/sidebar/sidebar';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DatePipe } from '@angular/common';
import { CategoriaService, Categoria } from '../services/categoria.service';
import { GastosService, Gasto } from '../services/gastos.service';
import { OnInit } from '@angular/core';
import { SettingsService } from '../services/ajustes.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-gastos',
  imports: [FormsModule, CommonModule, Sidebar, DatePipe],
  templateUrl: './gastos.html',
  styleUrl: './gastos.css',
})
export class Gastos implements OnInit {
  abrirModal = false;

  gastos: Gasto[] = [];

  nuevoGasto = {
    monto: '',
    fuente: '',
    categoria_id: 0,
    fecha: '',
    descripcion: ''
  };

  categorias: Categoria[] = [];

  moneda = '';

  constructor(
    private categoriaService: CategoriaService,
    private gastosService: GastosService,
    private settingsService: SettingsService,
    private authService: AuthService
  ) {
    this.settingsService.settings$.subscribe(settings => {
      this.moneda = settings.moneda;
    });

    this.gastosService.gastos$.subscribe(gastos => {
      this.gastos = gastos;
    });
  }

  ngOnInit() {
    this.categoriaService.categorias$.subscribe(categorias => {
      this.categorias = categorias;
    });
  }

  get totalGastos() {
    return this.gastosService.totalGastos;
  }

  openModal() {
    this.abrirModal = true;
  }

  cerrarModal() {
    this.abrirModal = false;
  }

  getCategoriaNombre(id: number): string {
    const categoria = this.categorias.find(c => c.id === id);
    return categoria ? categoria.nombre : 'Desconocida';
  }

  async agregarGasto() {
    if (this.nuevoGasto.monto && this.nuevoGasto.fuente && this.nuevoGasto.categoria_id && this.nuevoGasto.fecha) {
      const user = this.authService.getCurrentUser();
      if (!user) return;

      await this.gastosService.agregarGasto({
        monto: Number(this.nuevoGasto.monto),
        fuente: this.nuevoGasto.fuente,
        categoria_id: this.nuevoGasto.categoria_id,
        fecha: this.nuevoGasto.fecha,
        descripcion: this.nuevoGasto.descripcion,
        user_id: user.id
      });

      this.nuevoGasto = {
        monto: '',
        fuente: '',
        categoria_id: 0,
        fecha: '',
        descripcion: ''
      };

      this.cerrarModal();
    }
  }
}
