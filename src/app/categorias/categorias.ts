import { Component } from '@angular/core';
import { Sidebar } from '../dashboard/sidebar/sidebar';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { CategoriaService, Categoria } from '../services/categoria.service';

@Component({
  selector: 'app-categorias',
  imports: [Sidebar, FormsModule, CommonModule],
  templateUrl: './categorias.html',
  styleUrl: './categorias.css',
})
export class Categorias {

  mostrarModal = false;
  modoEdicion = false;

  indiceEditar: number | null = null;

  categorias: Categoria[] = [];

  constructor(private categoriaService: CategoriaService) {

    this.categorias = this.categoriaService.obtenerCategorias();

  }

  categoriaActual = {
    nombre: ''
  };

  abrirModalAgregar() {

    this.modoEdicion = false;

    this.categoriaActual = {
      nombre: ''
    };

    this.mostrarModal = true;

  }

  editarCategoria(index: number) {

    this.modoEdicion = true;
    this.indiceEditar = index;

    this.categoriaActual = { ...this.categorias[index] };

    this.mostrarModal = true;

  }

  guardarCategoria() {

    if (this.modoEdicion && this.indiceEditar !== null) {

      const categoria = this.categorias[this.indiceEditar];

      this.categoriaService.editarCategoria(
        categoria.id,
        this.categoriaActual.nombre
      );

    } else {

      this.categoriaService.agregarCategoria(
        this.categoriaActual.nombre
      );

    }

    this.categorias = this.categoriaService.obtenerCategorias();

    this.cerrarModal();
  }

  eliminarCategoria(index: number) {

    const categoria = this.categorias[index];

    this.categoriaService.eliminarCategoria(categoria.id);

    this.categorias = this.categoriaService.obtenerCategorias();

  }

  cerrarModal() {

    this.mostrarModal = false;
    this.indiceEditar = null;

  }

}