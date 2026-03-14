import { Component } from '@angular/core';
import { Sidebar } from '../dashboard/sidebar/sidebar';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DatePipe } from '@angular/common';
import { CategoriaService, Categoria } from '../services/categoria.service';
import { IngresosService, Ingreso } from '../services/ingresos.service';
import { OnInit } from '@angular/core';
import { SettingsService } from '../services/ajustes.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-ingresos',
  imports: [Sidebar, FormsModule, CommonModule, DatePipe],
  templateUrl: './ingresos.html',
  styleUrl: './ingresos.css',
})
export class Ingresos implements OnInit {
  abrirModal = false;

  ingresos: Ingreso[] = [];

  nuevoIngreso = {
    monto: '',
    fuente: '',
    categoria_id: 0,
    fecha: '',
    descripcion: ''
  };

  moneda = '';

  categorias: Categoria[] = [];

  constructor(
    private categoriaService: CategoriaService,
    private ingresosService: IngresosService,
    private settingsService: SettingsService,
    private authService: AuthService
  ) {
    this.settingsService.settings$.subscribe(settings => {
      this.moneda = settings.moneda;
    });

    this.ingresosService.ingresos$.subscribe(ingresos => {
      this.ingresos = ingresos;
    });
  }

  ngOnInit() {
    this.categoriaService.categorias$.subscribe(categorias => {
      this.categorias = categorias;
    });
  }

  get totalIngresos() {
    return this.ingresosService.totalIngresos;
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

  async agregarIngreso() {
    if (this.nuevoIngreso.monto && this.nuevoIngreso.fuente && this.nuevoIngreso.categoria_id && this.nuevoIngreso.fecha) {
      const user = this.authService.getCurrentUser();
      if (!user) return;

      await this.ingresosService.agregarIngreso({
        monto: Number(this.nuevoIngreso.monto),
        fuente: this.nuevoIngreso.fuente,
        categoria_id: this.nuevoIngreso.categoria_id,
        fecha: this.nuevoIngreso.fecha,
        descripcion: this.nuevoIngreso.descripcion,
        user_id: user.id
      });

      this.nuevoIngreso = {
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
