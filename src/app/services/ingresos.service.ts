import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { AuthService } from './auth.service';
import { SupabaseService } from './supabase.service';

const TIPO_INGRESO = 1;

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

export interface Ingreso {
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
export class IngresosService {

    private ingresosSubject = new BehaviorSubject<Ingreso[]>([]);
    ingresos$ = this.ingresosSubject.asObservable();

    constructor(
        private supabaseService: SupabaseService,
        private authService: AuthService
    ) {
        this.authService.user$.subscribe(user => {
            if (user) {
                this.loadIngresos(user.id);
            } else {
                this.ingresosSubject.next([]);
            }
        });
    }

    private async loadIngresos(userId: string) {
        try {
            const movimientos = await this.supabaseService.select<MovimientoRow>(
                'movimiento',
                '*',
                { idUsuario: userId, idTipoMovimiento: TIPO_INGRESO }
            );

            this.ingresosSubject.next((movimientos || []).map(this.mapMovimientoToIngreso));
        } catch (error) {
            console.error('Error loading ingresos:', error);
        }
    }

    obtenerIngresos(): Ingreso[] {
        return this.ingresosSubject.value;
    }

    async agregarIngreso(ingreso: Omit<Ingreso, 'id'>) {
        try {
            await this.supabaseService.insertOnly<MovimientoRow>('movimiento', {
                idCategoria: ingreso.categoria_id,
                idTipoMovimiento: TIPO_INGRESO,
                monto: ingreso.monto,
                descripcion: ingreso.descripcion || ingreso.fuente,
                fechaMovimiento: ingreso.fecha,
                idUsuario: ingreso.user_id
            });

            const user = this.authService.getCurrentUser();
            if (user) {
                this.ingresosSubject.next([
                    {
                        id: -Date.now(),
                        monto: ingreso.monto,
                        fuente: ingreso.descripcion || ingreso.fuente,
                        categoria_id: ingreso.categoria_id,
                        fecha: ingreso.fecha,
                        descripcion: ingreso.descripcion || ingreso.fuente,
                        user_id: user.id
                    },
                    ...this.ingresosSubject.value
                ]);
                void this.loadIngresos(user.id);
            }
        } catch (error) {
            console.error('Error adding ingreso:', error);
            throw error;
        }
    }

    async editarIngreso(id: number, ingreso: Partial<Ingreso>) {
        try {
            const user = this.authService.getCurrentUser();
            if (!user) return;

            await this.supabaseService.update<MovimientoRow>(
                'movimiento',
                this.mapIngresoPatchToMovimiento(ingreso),
                { idMovimiento: id, idUsuario: user.id, idTipoMovimiento: TIPO_INGRESO }
            );

            await this.loadIngresos(user.id);
        } catch (error) {
            console.error('Error updating ingreso:', error);
            throw error;
        }
    }

    async eliminarIngreso(id: number) {
        try {
            const user = this.authService.getCurrentUser();
            if (!user) return;

            await this.supabaseService.deleteOnly<MovimientoRow>(
                'movimiento',
                { idMovimiento: id, idUsuario: user.id, idTipoMovimiento: TIPO_INGRESO }
            );

            this.ingresosSubject.next(this.ingresosSubject.value.filter(ingreso => ingreso.id !== id));
            void this.loadIngresos(user.id);
        } catch (error) {
            console.error('Error deleting ingreso:', error);
            throw error;
        }
    }

    get totalIngresos(): number {
        return this.ingresosSubject.value.reduce(
            (sum, ingreso) => sum + Number(ingreso.monto),
            0
        );
    }

    private mapMovimientoToIngreso(movimiento: MovimientoRow): Ingreso {
        return {
            id: movimiento.idMovimiento,
            monto: Number(movimiento.monto),
            fuente: movimiento.descripcion || 'Ingreso',
            categoria_id: movimiento.idCategoria,
            fecha: movimiento.fechaMovimiento,
            descripcion: movimiento.descripcion || '',
            user_id: movimiento.idUsuario
        };
    }

    private mapIngresoPatchToMovimiento(ingreso: Partial<Ingreso>): Partial<MovimientoRow> {
        return {
            ...(ingreso.categoria_id !== undefined ? { idCategoria: ingreso.categoria_id } : {}),
            ...(ingreso.monto !== undefined ? { monto: ingreso.monto } : {}),
            ...(ingreso.fecha !== undefined ? { fechaMovimiento: ingreso.fecha } : {}),
            ...(ingreso.descripcion !== undefined || ingreso.fuente !== undefined
                ? { descripcion: ingreso.descripcion || ingreso.fuente || '' }
                : {})
        };
    }
}
