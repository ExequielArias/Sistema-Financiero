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
  ingresos: Ingreso[] = [];
  moneda = 'ARS';
  categorias: Categoria[] = [];
  errorMessage = '';
  saving = false;

  nuevoIngreso = {
    monto: '',
    fuente: '',
    categoria_id: 0,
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

  openModal() {
    this.errorMessage = '';
    this.abrirModal = true;
  }

  cerrarModal() {
    this.abrirModal = false;
  }

  getCategoriaNombre(id: number): string {
    const categoria = this.categorias.find(c => c.id === Number(id));
    return categoria ? categoria.nombre : 'Desconocida';
  }

  async agregarIngreso() {
    this.errorMessage = '';

    if (!this.nuevoIngreso.monto || !this.nuevoIngreso.fuente || !this.nuevoIngreso.categoria_id || !this.nuevoIngreso.fecha) {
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
      await this.ingresosService.agregarIngreso({
        monto: Number(this.nuevoIngreso.monto),
        fuente: this.nuevoIngreso.fuente,
        categoria_id: Number(this.nuevoIngreso.categoria_id),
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
    } catch {
      this.errorMessage = 'No se pudo guardar el ingreso. Intenta nuevamente.';
    } finally {
      this.saving = false;
      this.cdr.detectChanges();
    }
  }
}