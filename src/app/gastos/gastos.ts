import { Component } from '@angular/core';
import { Sidebar } from '../dashboard/sidebar/sidebar';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-gastos',
  imports: [FormsModule, CommonModule, Sidebar],
  templateUrl: './gastos.html',
  styleUrl: './gastos.css',
})
export class Gastos {
  abrirModal = false;

  gastos: any[] = [];

  nuevoGasto = {
    monto: '',
    fuente: '',
    categoria: '',
    fecha: '',
    descripcion: ''
  };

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
