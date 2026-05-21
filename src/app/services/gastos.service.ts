import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { AuthService } from './auth.service';
import { SupabaseService } from './supabase.service';

const TIPO_EGRESO = 2;

interface MovimientoRow {
    idMovimiento: number;
    idCategoria: number;
    idTipoMovimiento: number;
    monto: number;
    fechaCreacion?: string;
    descripcion: string;
    fechaMovimiento: string;
    idUsuario: string;
}

export interface Gasto {
    id: number;
    monto: number;
    fuente: string;
    categoria_id: number;
    fecha: string;
    descripcion: string;
    user_id: string;
}

@Injectable({
    providedIn: 'root'
})
export class GastosService {

    private gastosSubject = new BehaviorSubject<Gasto[]>([]);
    gastos$ = this.gastosSubject.asObservable();

    constructor(
        private supabaseService: SupabaseService,
        private authService: AuthService
    ) {
        this.authService.user$.subscribe(user => {
            if (user) {
                this.loadGastos(user.id);
            } else {
                this.gastosSubject.next([]);
            }
        });
    }

    private async loadGastos(userId: string) {
        try {
            const movimientos = await this.supabaseService.select<MovimientoRow>(
                'movimiento',
                '*',
                { idUsuario: userId, idTipoMovimiento: TIPO_EGRESO }
            );

            this.gastosSubject.next((movimientos || []).map(this.mapMovimientoToGasto));
        } catch (error) {
            console.error('Error loading gastos:', error);
        }
    }

    obtenerGastos(): Gasto[] {
        return this.gastosSubject.value;
    }

    async agregarGasto(gasto: Omit<Gasto, 'id'>) {
        try {
            await this.supabaseService.insertOnly<MovimientoRow>('movimiento', {
                idCategoria: gasto.categoria_id,
                idTipoMovimiento: TIPO_EGRESO,
                monto: gasto.monto,
                descripcion: gasto.descripcion || gasto.fuente,
                fechaMovimiento: gasto.fecha,
                idUsuario: gasto.user_id
            });

            const user = this.authService.getCurrentUser();
            if (user) {
                this.gastosSubject.next([
                    {
                        id: -Date.now(),
                        monto: gasto.monto,
                        fuente: gasto.descripcion || gasto.fuente,
                        categoria_id: gasto.categoria_id,
                        fecha: gasto.fecha,
                        descripcion: gasto.descripcion || gasto.fuente,
                        user_id: user.id
                    },
                    ...this.gastosSubject.value
                ]);
                void this.loadGastos(user.id);
            }
        } catch (error) {
            console.error('Error adding gasto:', error);
            throw error;
        }
    }

    async editarGasto(id: number, gasto: Partial<Gasto>) {
        try {
            const user = this.authService.getCurrentUser();
            if (!user) return;

            await this.supabaseService.update<MovimientoRow>(
                'movimiento',
                this.mapGastoPatchToMovimiento(gasto),
                { idMovimiento: id, idUsuario: user.id, idTipoMovimiento: TIPO_EGRESO }
            );

            await this.loadGastos(user.id);
        } catch (error) {
            console.error('Error updating gasto:', error);
            throw error;
        }
    }

    async eliminarGasto(id: number) {
        try {
            const user = this.authService.getCurrentUser();
            if (!user) return;

            await this.supabaseService.deleteOnly<MovimientoRow>(
                'movimiento',
                { idMovimiento: id, idUsuario: user.id, idTipoMovimiento: TIPO_EGRESO }
            );

            this.gastosSubject.next(this.gastosSubject.value.filter(gasto => gasto.id !== id));
            void this.loadGastos(user.id);
        } catch (error) {
            console.error('Error deleting gasto:', error);
            throw error;
        }
    }

    get totalGastos(): number {
        return this.gastosSubject.value.reduce(
            (sum, gasto) => sum + Number(gasto.monto),
            0
        );
    }

    private mapMovimientoToGasto(movimiento: MovimientoRow): Gasto {
        return {
            id: movimiento.idMovimiento,
            monto: Number(movimiento.monto),
            fuente: movimiento.descripcion || 'Egreso',
            categoria_id: movimiento.idCategoria,
            fecha: movimiento.fechaMovimiento,
            descripcion: movimiento.descripcion || '',
            user_id: movimiento.idUsuario
        };
    }

    private mapGastoPatchToMovimiento(gasto: Partial<Gasto>): Partial<MovimientoRow> {
        return {
            ...(gasto.categoria_id !== undefined ? { idCategoria: gasto.categoria_id } : {}),
            ...(gasto.monto !== undefined ? { monto: gasto.monto } : {}),
            ...(gasto.fecha !== undefined ? { fechaMovimiento: gasto.fecha } : {}),
            ...(gasto.descripcion !== undefined || gasto.fuente !== undefined
                ? { descripcion: gasto.descripcion || gasto.fuente || '' }
                : {})
        };
    }
}
