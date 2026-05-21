import { Injectable, OnDestroy } from '@angular/core';
import { BehaviorSubject, Subject, from, of } from 'rxjs';
import { switchMap, takeUntil } from 'rxjs/operators';
import { AuthService } from './auth.service';
import { SupabaseService } from './supabase.service';

export interface UsuarioPerfil {
    id: string;
    nombre_usuario: string;
    creado?: string;
}

@Injectable({
    providedIn: 'root'
})
export class UsuarioService implements OnDestroy {

    private usuarioPerfilSubject = new BehaviorSubject<UsuarioPerfil | null>(null);
    usuarioPerfil$ = this.usuarioPerfilSubject.asObservable();

    private destroy$ = new Subject<void>();

    constructor(
        private supabaseService: SupabaseService,
        private authService: AuthService
    ) {
        this.authService.user$
            .pipe(
                takeUntil(this.destroy$),
                switchMap(user => {
                    if (user) {
                        return from(this.loadUsuarioPerfil(user.id));
                    }

                    this.usuarioPerfilSubject.next(null);
                    return of(null);
                })
            )
            .subscribe();
    }

    private async loadUsuarioPerfil(userId: string): Promise<UsuarioPerfil | null> {
        try {
            const usuarios = await this.supabaseService.select<UsuarioPerfil>(
                'usuarios',
                '*',
                { id: userId }
            );

            const perfil = usuarios?.[0] || await this.createUsuarioPerfil(userId, 'Usuario');
            this.usuarioPerfilSubject.next(perfil);

            return perfil;
        } catch {
            return null;
        }
    }

    getUsuarioPerfil(): UsuarioPerfil | null {
        return this.usuarioPerfilSubject.value;
    }

    async updateNombreUsuario(userId: string, nombre: string) {
        const result = await this.supabaseService.update<UsuarioPerfil>(
            'usuarios',
            { nombre_usuario: nombre },
            { id: userId }
        );

        const perfilActualizado = result?.[0] || await this.createUsuarioPerfil(userId, nombre);
        this.usuarioPerfilSubject.next(perfilActualizado);

        return perfilActualizado;
    }

    ngOnDestroy() {
        this.destroy$.next();
        this.destroy$.complete();
    }

    private async createUsuarioPerfil(userId: string, nombre: string): Promise<UsuarioPerfil> {
        const nuevoUsuario: UsuarioPerfil = {
            id: userId,
            nombre_usuario: nombre
        };

        const insertResult = await this.supabaseService.insert<UsuarioPerfil>('usuarios', nuevoUsuario);
        return insertResult?.[0] || nuevoUsuario;
    }
}
