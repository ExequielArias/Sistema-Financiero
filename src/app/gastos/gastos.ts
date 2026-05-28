import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { Sidebar } from '../dashboard/sidebar/sidebar';
import { AuthService } from '../services/auth.service';
import { Categoria, CategoriaService } from '../services/categoria.service';
import { Gasto, GastosService } from '../services/gastos.service';
import { SettingsService } from '../services/ajustes.service';

@Component({
  selector: 'app-gastos',
  imports: [FormsModule, CommonModule, Sidebar, DatePipe],
  templateUrl: './gastos.html',
  styleUrl: './gastos.css',
})
export class Gastos implements OnInit, OnDestroy {

  abrirModal = false;
  modoEdicion = false;
  gastoEditandoId: number | null = null;

  gastos: Gasto[] = [];
  categorias: Categoria[] = [];
  moneda = 'ARS';
  errorMessage = '';
  saving = false;

  // Estado para crear categoría inline
  mostrarNuevaCategoria = false;
  nuevaCategoriaInput = '';
  creandoCategoria = false;
  errorNuevaCategoria = '';

  // Formulario unificado para crear y editar
  gastoForm = {
    monto: '' as string | number,
    fuente: '',
    categoria_id: 0 as string | number,
    fecha: '',
    descripcion: ''
  };

  private destroy$ = new Subject<void>();

  constructor(
    private categoriaService: CategoriaService,
    private gastosService: GastosService,
    private settingsService: SettingsService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit() {
    this.settingsService.settings$
      .pipe(takeUntil(this.destroy$))
      .subscribe(settings => {
        this.moneda = settings.moneda || 'ARS';
        this.cdr.markForCheck();
      });

    this.gastosService.gastos$
      .pipe(takeUntil(this.destroy$))
      .subscribe(gastos => {
        this.gastos = gastos;
        this.cdr.markForCheck();
      });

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

  get totalGastos() {
    return this.gastosService.totalGastos;
  }

  getCategoriaNombre(id: number): string {
    const categoria = this.categorias.find(c => c.id === Number(id));
    return categoria ? categoria.nombre : 'Desconocida';
  }

  // ── Apertura de modal ─────────────────────────────────────────────────────

  openModal() {
    this.modoEdicion = false;
    this.gastoEditandoId = null;
    this.gastoForm = { monto: '', fuente: '', categoria_id: 0, fecha: '', descripcion: '' };
    this.errorMessage = '';
    this.resetNuevaCategoria();
    this.abrirModal = true;
  }

  openEditModal(gasto: Gasto) {
    this.modoEdicion = true;
    this.gastoEditandoId = gasto.id;
    this.gastoForm = {
      monto: gasto.monto,
      fuente: gasto.fuente,
      categoria_id: gasto.categoria_id,
      fecha: gasto.fecha,          // formato 'YYYY-MM-DD' que el input type="date" entiende
      descripcion: gasto.descripcion
    };
    this.errorMessage = '';
    this.resetNuevaCategoria();
    this.abrirModal = true;
  }

  cerrarModal() {
    this.abrirModal = false;
    this.modoEdicion = false;
    this.gastoEditandoId = null;
    this.resetNuevaCategoria();
  }

  // ── Creación inline de categoría ─────────────────────────────────────────

  toggleNuevaCategoria() {
    this.mostrarNuevaCategoria = !this.mostrarNuevaCategoria;
    if (!this.mostrarNuevaCategoria) {
      this.nuevaCategoriaInput = '';
      this.errorNuevaCategoria = '';
    }
  }

  async crearNuevaCategoria() {
    const nombre = this.nuevaCategoriaInput.trim();
    if (!nombre) {
      this.errorNuevaCategoria = 'Ingresa un nombre para la categoría.';
      return;
    }
    this.errorNuevaCategoria = '';
    this.creandoCategoria = true;
    try {
      await this.categoriaService.agregarCategoria(nombre);
      const categoriaCreada = this.categoriaService.obtenerCategorias()
        .find(c => c.nombre === nombre);
      if (categoriaCreada) {
        this.gastoForm.categoria_id = categoriaCreada.id;
      }
      this.nuevaCategoriaInput = '';
      this.mostrarNuevaCategoria = false;
    } catch {
      this.errorNuevaCategoria = 'No se pudo crear la categoría. Intenta nuevamente.';
    } finally {
      this.creandoCategoria = false;
      this.cdr.detectChanges();
    }
  }

  private resetNuevaCategoria() {
    this.mostrarNuevaCategoria = false;
    this.nuevaCategoriaInput = '';
    this.errorNuevaCategoria = '';
    this.creandoCategoria = false;
  }

  // ── Guardar (crear o editar) ──────────────────────────────────────────────

  async guardarGasto() {
    this.errorMessage = '';

    if (!this.gastoForm.monto || !this.gastoForm.fuente || !this.gastoForm.categoria_id || !this.gastoForm.fecha) {
      this.errorMessage = 'Completa monto, fuente, categoria y fecha.';
      return;
    }

    const user = this.authService.getCurrentUser();
    if (!user) {
      this.errorMessage = 'Tu sesion expiro. Vuelve a iniciar sesion.';
      return;
    }

    try {
      this.saving = true;

      if (this.modoEdicion && this.gastoEditandoId !== null) {
        // ── EDITAR ──
        await this.gastosService.editarGasto(this.gastoEditandoId, {
          monto: Number(this.gastoForm.monto),
          fuente: this.gastoForm.fuente,
          categoria_id: Number(this.gastoForm.categoria_id),
          fecha: this.gastoForm.fecha,
          descripcion: this.gastoForm.descripcion
        });
      } else {
        // ── CREAR ──
        await this.gastosService.agregarGasto({
          monto: Number(this.gastoForm.monto),
          fuente: this.gastoForm.fuente,
          categoria_id: Number(this.gastoForm.categoria_id),
          fecha: this.gastoForm.fecha,
          descripcion: this.gastoForm.descripcion,
          user_id: user.id
        });
      }

      this.cerrarModal();
    } catch {
      this.errorMessage = this.modoEdicion
        ? 'No se pudo actualizar el gasto. Intenta nuevamente.'
        : 'No se pudo guardar el gasto. Intenta nuevamente.';
    } finally {
      this.saving = false;
      this.cdr.detectChanges();
    }
  }
}