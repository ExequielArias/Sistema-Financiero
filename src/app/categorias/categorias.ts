import { ChangeDetectorRef, Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { Sidebar } from '../dashboard/sidebar/sidebar';
import { Categoria, CategoriaService } from '../services/categoria.service';

@Component({
  selector: 'app-categorias',
  imports: [Sidebar, FormsModule, CommonModule],
  templateUrl: './categorias.html',
  styleUrl: './categorias.css',
})
export class Categorias implements OnDestroy {
  mostrarModal = false;
  modoEdicion = false;
  indiceEditar: number | null = null;
  categorias: Categoria[] = [];
  errorMessage = '';
  saving = false;
  categoriaActual = {
    nombre: ''
  };

  private destroy$ = new Subject<void>();

  constructor(
    private categoriaService: CategoriaService,
    private cdr: ChangeDetectorRef
  ) {
    this.categoriaService.categorias$
      .pipe(takeUntil(this.destroy$))
      .subscribe(categorias => {
        this.categorias = categorias;
        this.cdr.markForCheck();
      });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  abrirModalAgregar() {
    this.errorMessage = '';
    this.modoEdicion = false;
    this.categoriaActual = { nombre: '' };
    this.mostrarModal = true;
  }

  editarCategoria(index: number) {
    this.errorMessage = '';
    this.modoEdicion = true;
    this.indiceEditar = index;
    this.categoriaActual = { ...this.categorias[index] };
    this.mostrarModal = true;
  }

  async guardarCategoria() {
    this.errorMessage = '';
    if (!this.categoriaActual.nombre.trim()) {
      this.errorMessage = 'Ingresa un nombre para la categoria.';
      return;
    }

    try {
      this.saving = true;
      if (this.modoEdicion && this.indiceEditar !== null) {
        const categoria = this.categorias[this.indiceEditar];
        await this.categoriaService.editarCategoria(categoria.id, this.categoriaActual.nombre);
      } else {
        await this.categoriaService.agregarCategoria(this.categoriaActual.nombre);
      }
      this.cerrarModal();
    } catch {
      this.errorMessage = 'No se pudo guardar la categoria. Intenta nuevamente.';
    } finally {
      this.saving = false;
      this.cdr.detectChanges();
    }
  }

  async eliminarCategoria(index: number) {
    this.errorMessage = '';
    const categoria = this.categorias[index];
    try {
      await this.categoriaService.eliminarCategoria(categoria.id);
    } catch {
      this.errorMessage = 'No se pudo eliminar la categoria.';
    } finally {
      this.cdr.detectChanges();
    }
  }

  cerrarModal() {
    this.mostrarModal = false;
    this.indiceEditar = null;
  }
}