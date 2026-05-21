import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { AuthService } from './auth.service';
import { SupabaseService } from './supabase.service';

interface CategoriaRow {
    idCategoria: number;
    nombreCategoria: string;
}

interface CategoriaUsuarioRow {
    idCategoriaUsuario: number;
    idCategoria: number;
    idUsuario: string;
}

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

    constructor(
        private supabaseService: SupabaseService,
        private authService: AuthService
    ) {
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
            const relaciones = await this.supabaseService.select<CategoriaUsuarioRow>(
                'categoriaUsuario',
                '*',
                { idUsuario: userId }
            );

            if (!relaciones.length) {
                this.categoriasSubject.next([]);
                return;
            }

            const categorias = await this.supabaseService.select<CategoriaRow>('categorias');
            const categoriaIds = new Set(relaciones.map(relacion => Number(relacion.idCategoria)));

            this.categoriasSubject.next(
                categorias
                    .filter(categoria => categoriaIds.has(Number(categoria.idCategoria)))
                    .map(categoria => ({
                        id: Number(categoria.idCategoria),
                        nombre: categoria.nombreCategoria,
                        user_id: userId
                    }))
            );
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
            const categoriaResult = await this.supabaseService.insert<CategoriaRow>('categorias', {
                nombreCategoria: nombre
            });

            const categoria = categoriaResult[0];

            await this.supabaseService.insertOnly<CategoriaUsuarioRow>('categoriaUsuario', {
                idCategoria: categoria.idCategoria,
                idUsuario: user.id
            });

            this.categoriasSubject.next([
                ...this.categoriasSubject.value,
                {
                    id: Number(categoria.idCategoria),
                    nombre: categoria.nombreCategoria,
                    user_id: user.id
                }
            ]);
            void this.loadCategorias(user.id);
        } catch (error) {
            console.error('Error adding categoria:', error);
            throw error;
        }
    }

    async editarCategoria(id: number, nombre: string) {
        try {
            const user = this.authService.getCurrentUser();
            if (!user) return;

            await this.supabaseService.update<CategoriaRow>(
                'categorias',
                { nombreCategoria: nombre },
                { idCategoria: id }
            );

            this.categoriasSubject.next(
                this.categoriasSubject.value.map(categoria =>
                    categoria.id === id ? { ...categoria, nombre } : categoria
                )
            );
            void this.loadCategorias(user.id);
        } catch (error) {
            console.error('Error updating categoria:', error);
            throw error;
        }
    }

    async eliminarCategoria(id: number) {
        try {
            const user = this.authService.getCurrentUser();
            if (!user) return;

            await this.supabaseService.deleteOnly<CategoriaUsuarioRow>(
                'categoriaUsuario',
                { idCategoria: id, idUsuario: user.id }
            );

            this.categoriasSubject.next(this.categoriasSubject.value.filter(categoria => categoria.id !== id));
            void this.loadCategorias(user.id);
        } catch (error) {
            console.error('Error deleting categoria:', error);
            throw error;
        }
    }
}
