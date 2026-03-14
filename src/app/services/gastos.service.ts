import { Injectable } from '@angular/core';
import { SupabaseService } from './supabase.service';
import { AuthService } from './auth.service';
import { BehaviorSubject } from 'rxjs';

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

    constructor(private supabaseService: SupabaseService, private authService: AuthService) {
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
            const gastos = await this.supabaseService.select('gastos', '*', { user_id: userId });
            this.gastosSubject.next(gastos);
        } catch (error) {
            console.error('Error loading gastos:', error);
        }
    }

    obtenerGastos(): Gasto[] {
        return this.gastosSubject.value;
    }

    async agregarGasto(gasto: Omit<Gasto, 'id'>) {
        try {
            await this.supabaseService.insert('gastos', gasto);
            const user = this.authService.getCurrentUser();
            if (user) this.loadGastos(user.id);
        } catch (error) {
            console.error('Error adding gasto:', error);
        }
    }

    async editarGasto(id: number, gasto: Partial<Gasto>) {
        try {
            await this.supabaseService.update('gastos', gasto, { id });
            const user = this.authService.getCurrentUser();
            if (user) this.loadGastos(user.id);
        } catch (error) {
            console.error('Error updating gasto:', error);
        }
    }

    async eliminarGasto(id: number) {
        try {
            await this.supabaseService.delete('gastos', { id });
            const user = this.authService.getCurrentUser();
            if (user) this.loadGastos(user.id);
        } catch (error) {
            console.error('Error deleting gasto:', error);
        }
    }

    get totalGastos(): number {
        return this.gastosSubject.value.reduce((sum, gasto) => sum + Number(gasto.monto), 0);
    }
}