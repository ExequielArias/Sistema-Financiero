import { Component } from '@angular/core';
import { Sidebar } from '../dashboard/sidebar/sidebar';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-ingresos',
  imports: [Sidebar, FormsModule, CommonModule],
  templateUrl: './ingresos.html',
  styleUrl: './ingresos.css',
})
export class Ingresos {
  abrirModal = false;

  ingresos: any[] = [];

  nuevoIngreso = {
    monto: '',
    fuente: '',
    categoria: '',
    fecha: '',
    descripcion: ''
  };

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
