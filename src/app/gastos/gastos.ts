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
  gastos: Gasto[] = [];
  categorias: Categoria[] = [];
  moneda = 'ARS';
  errorMessage = '';
  saving = false;

  nuevoGasto = {
    monto: '',
    fuente: '',
    categoria_id: 0,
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

  async agregarGasto() {
    this.errorMessage = '';

    if (!this.nuevoGasto.monto || !this.nuevoGasto.fuente || !this.nuevoGasto.categoria_id || !this.nuevoGasto.fecha) {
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
      await this.gastosService.agregarGasto({
        monto: Number(this.nuevoGasto.monto),
        fuente: this.nuevoGasto.fuente,
        categoria_id: Number(this.nuevoGasto.categoria_id),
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
    } catch {
      this.errorMessage = 'No se pudo guardar el gasto. Intenta nuevamente.';
    } finally {
      this.saving = false;
      this.cdr.detectChanges();
    }
  }
}