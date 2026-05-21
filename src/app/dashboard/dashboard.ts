import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { combineLatest, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { Categoria, CategoriaService } from '../services/categoria.service';
import { Gasto, GastosService } from '../services/gastos.service';
import { Ingreso, IngresosService } from '../services/ingresos.service';
import { SettingsService } from '../services/ajustes.service';
import { Sidebar } from './sidebar/sidebar';

interface MonthlySummary {
  label: string;
  ingresos: number;
  gastos: number;
}

interface CategorySummary {
  nombre: string;
  total: number;
  porcentaje: number;
  color: string;
}

type RecentMovement = {
  tipo: 'ingreso' | 'gasto';
  fuente: string;
  monto: number;
  fecha: string;
  categoria: string;
};

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, Sidebar],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit, OnDestroy {
  totalIngresos = 0;
  totalGastos = 0;
  saldoTotal = 0;
  moneda = 'ARS';

  monthlySummary: MonthlySummary[] = [];
  categorySummary: CategorySummary[] = [];
  recentIngresos: RecentMovement[] = [];
  recentGastos: RecentMovement[] = [];
  maxMonthlyAmount = 1;

  private destroy$ = new Subject<void>();
  private readonly categoryColors = ['#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#14b8a6', '#ec4899'];

  constructor(
    private ingresosService: IngresosService,
    private gastosService: GastosService,
    private categoriaService: CategoriaService,
    private settingsService: SettingsService
  ) {}

  ngOnInit() {
    combineLatest([
      this.ingresosService.ingresos$,
      this.gastosService.gastos$,
      this.categoriaService.categorias$,
      this.settingsService.settings$
    ])
      .pipe(takeUntil(this.destroy$))
      .subscribe(([ingresos, gastos, categorias, settings]) => {
        this.moneda = settings.moneda || 'ARS';
        this.totalIngresos = this.sumAmounts(ingresos);
        this.totalGastos = this.sumAmounts(gastos);
        this.saldoTotal = this.totalIngresos - this.totalGastos;
        this.monthlySummary = this.buildMonthlySummary(ingresos, gastos);
        this.maxMonthlyAmount = Math.max(
          1,
          ...this.monthlySummary.flatMap(month => [month.ingresos, month.gastos])
        );
        this.categorySummary = this.buildCategorySummary(gastos, categorias);
        this.recentIngresos = this.buildRecentMovements(ingresos, categorias, 'ingreso');
        this.recentGastos = this.buildRecentMovements(gastos, categorias, 'gasto');
      });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  barHeight(value: number): string {
    const percentage = Math.max(4, Math.round((value / this.maxMonthlyAmount) * 100));
    return `${percentage}%`;
  }

  private sumAmounts(items: Array<Ingreso | Gasto>): number {
    return items.reduce((sum, item) => sum + Number(item.monto || 0), 0);
  }

  private buildMonthlySummary(ingresos: Ingreso[], gastos: Gasto[]): MonthlySummary[] {
    const months = this.lastSixMonths();
    const byKey = new Map(months.map(month => [month.key, { label: month.label, ingresos: 0, gastos: 0 }]));

    ingresos.forEach(ingreso => {
      const key = this.monthKey(ingreso.fecha);
      const summary = byKey.get(key);
      if (summary) summary.ingresos += Number(ingreso.monto || 0);
    });

    gastos.forEach(gasto => {
      const key = this.monthKey(gasto.fecha);
      const summary = byKey.get(key);
      if (summary) summary.gastos += Number(gasto.monto || 0);
    });

    return Array.from(byKey.values());
  }

  private buildCategorySummary(gastos: Gasto[], categorias: Categoria[]): CategorySummary[] {
    const totals = new Map<number, number>();

    gastos.forEach(gasto => {
      const current = totals.get(gasto.categoria_id) || 0;
      totals.set(gasto.categoria_id, current + Number(gasto.monto || 0));
    });

    const totalGastos = Array.from(totals.values()).reduce((sum, total) => sum + total, 0);

    return Array.from(totals.entries())
      .map(([categoriaId, total], index) => ({
        nombre: this.getCategoriaNombre(categorias, categoriaId),
        total,
        porcentaje: totalGastos > 0 ? Math.round((total / totalGastos) * 100) : 0,
        color: this.categoryColors[index % this.categoryColors.length]
      }))
      .sort((a, b) => b.total - a.total);
  }

  private buildRecentMovements(
    items: Array<Ingreso | Gasto>,
    categorias: Categoria[],
    tipo: RecentMovement['tipo']
  ): RecentMovement[] {
    return [...items]
      .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime())
      .slice(0, 5)
      .map(item => ({
        tipo,
        fuente: item.fuente,
        monto: Number(item.monto || 0),
        fecha: item.fecha,
        categoria: this.getCategoriaNombre(categorias, item.categoria_id)
      }));
  }

  private getCategoriaNombre(categorias: Categoria[], id: number): string {
    return categorias.find(categoria => categoria.id === Number(id))?.nombre || 'Sin categoria';
  }

  private lastSixMonths(): Array<{ key: string; label: string }> {
    const formatter = new Intl.DateTimeFormat('es-AR', { month: 'short' });
    const today = new Date();

    return Array.from({ length: 6 }, (_, index) => {
      const date = new Date(today.getFullYear(), today.getMonth() - (5 - index), 1);
      return {
        key: this.monthKey(date.toISOString()),
        label: formatter.format(date).replace('.', '')
      };
    });
  }

  private monthKey(fecha: string): string {
    const date = new Date(fecha);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
  }
}
