import { Injectable } from '@angular/core';
import { SupabaseService } from './supabase.service';
import { AuthService } from './auth.service';
import { BehaviorSubject } from 'rxjs';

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

    constructor(private supabaseService: SupabaseService, private authService: AuthService) {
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
            const ingresos = await this.supabaseService.select('ingresos', '*', { user_id: userId });
            this.ingresosSubject.next(ingresos);
        } catch (error) {
            console.error('Error loading ingresos:', error);
        }
    }

    obtenerIngresos(): Ingreso[] {
        return this.ingresosSubject.value;
    }

    async agregarIngreso(ingreso: Omit<Ingreso, 'id'>) {
        try {
            await this.supabaseService.insert('ingresos', ingreso);
            const user = this.authService.getCurrentUser();
            if (user) this.loadIngresos(user.id);
        } catch (error) {
            console.error('Error adding ingreso:', error);
        }
    }

    async editarIngreso(id: number, ingreso: Partial<Ingreso>) {
        try {
            await this.supabaseService.update('ingresos', ingreso, { id });
            const user = this.authService.getCurrentUser();
            if (user) this.loadIngresos(user.id);
        } catch (error) {
            console.error('Error updating ingreso:', error);
        }
    }

    async eliminarIngreso(id: number) {
        try {
            await this.supabaseService.delete('ingresos', { id });
            const user = this.authService.getCurrentUser();
            if (user) this.loadIngresos(user.id);
        } catch (error) {
            console.error('Error deleting ingreso:', error);
        }
    }

    get totalIngresos(): number {
        return this.ingresosSubject.value.reduce((sum, ingreso) => sum + Number(ingreso.monto), 0);
    }
}