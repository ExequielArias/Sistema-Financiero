import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { Sidebar } from '../dashboard/sidebar/sidebar';
import { AuthService } from '../services/auth.service';
import { Categoria, CategoriaService } from '../services/categoria.service';
import { Ingreso, IngresosService } from '../services/ingresos.service';
import { SettingsService } from '../services/ajustes.service';

@Component({
  selector: 'app-ingresos',
  imports: [Sidebar, FormsModule, CommonModule, DatePipe],
  templateUrl: './ingresos.html',
  styleUrl: './ingresos.css',
})
export class Ingresos implements OnInit, OnDestroy {

  abrirModal = false;
  modoEdicion = false;
  ingresoEditandoId: number | null = null;

  ingresos: Ingreso[] = [];
  moneda = 'ARS';
  categorias: Categoria[] = [];
  errorMessage = '';
  saving = false;

  // Estado para crear categoría inline
  mostrarNuevaCategoria = false;
  nuevaCategoriaInput = '';
  creandoCategoria = false;
  errorNuevaCategoria = '';

  // Formulario unificado para crear y editar
  ingresoForm = {
    monto: '' as string | number,
    fuente: '',
    categoria_id: 0 as string | number,
    fecha: '',
    descripcion: ''
  };

  private destroy$ = new Subject<void>();

  constructor(
    private categoriaService: CategoriaService,
    private ingresosService: IngresosService,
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

    this.ingresosService.ingresos$
      .pipe(takeUntil(this.destroy$))
      .subscribe(ingresos => {
        this.ingresos = ingresos;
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

  get totalIngresos() {
    return this.ingresosService.totalIngresos;
  }

  getCategoriaNombre(id: number): string {
    const categoria = this.categorias.find(c => c.id === Number(id));
    return categoria ? categoria.nombre : 'Desconocida';
  }

  // ── Apertura de modal ─────────────────────────────────────────────────────

  openModal() {
    this.modoEdicion = false;
    this.ingresoEditandoId = null;
    this.ingresoForm = { monto: '', fuente: '', categoria_id: 0, fecha: '', descripcion: '' };
    this.errorMessage = '';
    this.resetNuevaCategoria();
    this.abrirModal = true;
  }

  openEditModal(ingreso: Ingreso) {
    this.modoEdicion = true;
    this.ingresoEditandoId = ingreso.id;
    this.ingresoForm = {
      monto: ingreso.monto,
      fuente: ingreso.fuente,
      categoria_id: ingreso.categoria_id,
      fecha: ingreso.fecha,        // formato 'YYYY-MM-DD' que el input type="date" entiende
      descripcion: ingreso.descripcion
    };
    this.errorMessage = '';
    this.resetNuevaCategoria();
    this.abrirModal = true;
  }

  cerrarModal() {
    this.abrirModal = false;
    this.modoEdicion = false;
    this.ingresoEditandoId = null;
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
        this.ingresoForm.categoria_id = categoriaCreada.id;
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

  async guardarIngreso() {
    this.errorMessage = '';

    if (!this.ingresoForm.monto || !this.ingresoForm.fuente || !this.ingresoForm.categoria_id || !this.ingresoForm.fecha) {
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

      if (this.modoEdicion && this.ingresoEditandoId !== null) {
        // ── EDITAR ──
        await this.ingresosService.editarIngreso(this.ingresoEditandoId, {
          monto: Number(this.ingresoForm.monto),
          fuente: this.ingresoForm.fuente,
          categoria_id: Number(this.ingresoForm.categoria_id),
          fecha: this.ingresoForm.fecha,
          descripcion: this.ingresoForm.descripcion
        });
      } else {
        // ── CREAR ──
        await this.ingresosService.agregarIngreso({
          monto: Number(this.ingresoForm.monto),
          fuente: this.ingresoForm.fuente,
          categoria_id: Number(this.ingresoForm.categoria_id),
          fecha: this.ingresoForm.fecha,
          descripcion: this.ingresoForm.descripcion,
          user_id: user.id
        });
      }

      this.cerrarModal();
    } catch {
      this.errorMessage = this.modoEdicion
        ? 'No se pudo actualizar el ingreso. Intenta nuevamente.'
        : 'No se pudo guardar el ingreso. Intenta nuevamente.';
    } finally {
      this.saving = false;
      this.cdr.detectChanges();
    }
  }
}