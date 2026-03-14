import { Injectable } from '@angular/core';
import { SupabaseService } from './supabase.service';
import { AuthService } from './auth.service';
import { Observable, BehaviorSubject } from 'rxjs';

export interface Categoria {
    id: number;
    nombre: string;
    user_id: string;
}

@Injectable({
    providedIn: 'root'
})
export class CategoriaService {

    private categoriasSubject = new BehaviorSubject<Categoria[]>([]);
    categorias$ = this.categoriasSubject.asObservable();

    constructor(private supabaseService: SupabaseService, private authService: AuthService) {
        this.authService.user$.subscribe(user => {
            if (user) {
                this.loadCategorias(user.id);
            } else {
                this.categoriasSubject.next([]);
            }
        });
    }

    private async loadCategorias(userId: string) {
        try {
            const categorias = await this.supabaseService.select('categorias', '*', { user_id: userId });
            this.categoriasSubject.next(categorias);
        } catch (error) {
            console.error('Error loading categorias:', error);
        }
    }

    obtenerCategorias(): Categoria[] {
        return this.categoriasSubject.value;
    }

    async agregarCategoria(nombre: string) {
        const user = this.authService.getCurrentUser();
        if (!user) return;

        try {
            const nuevaCategoria = { nombre, user_id: user.id };
            await this.supabaseService.insert('categorias', nuevaCategoria);
            this.loadCategorias(user.id);
        } catch (error) {
            console.error('Error adding categoria:', error);
        }
    }

    async editarCategoria(id: number, nombre: string) {
        try {
            await this.supabaseService.update('categorias', { nombre }, { id });
            const user = this.authService.getCurrentUser();
            if (user) this.loadCategorias(user.id);
        } catch (error) {
            console.error('Error updating categoria:', error);
        }
    }

    async eliminarCategoria(id: number) {
        try {
            await this.supabaseService.delete('categorias', { id });
            const user = this.authService.getCurrentUser();
            if (user) this.loadCategorias(user.id);
        } catch (error) {
            console.error('Error deleting categoria:', error);
        }
    }
}