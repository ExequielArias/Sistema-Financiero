// Ajustes.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { AuthService } from './auth.service';
import { SupabaseService } from './supabase.service';

export interface AppSettings {
    id_configuracion?: number;
    moneda: string;
    tema: string;
    color: string;
    id_usuario: string;
}

const DEFAULT_SETTINGS: AppSettings = {
    moneda: 'ARS',
    tema: 'oscuro',
    color: '#6366f1',
    id_usuario: ''
};

@Injectable({
    providedIn: 'root'
})
export class SettingsService {
    private settingsSubject = new BehaviorSubject<AppSettings>(DEFAULT_SETTINGS);
    settings$ = this.settingsSubject.asObservable();

    constructor(
        private supabaseService: SupabaseService,
        private authService: AuthService
    ) {
        this.authService.user$.subscribe(user => {
            if (user) {
                this.loadSettings(user.id);
            } else {
                this.settingsSubject.next(DEFAULT_SETTINGS); // Reiniciar a default si no hay usuario
            }
        });
    }

    private async loadSettings(userId: string) {
        const existing = await this.supabaseService.select<AppSettings>(
            'configuracion_usuario',
            '*',
            { id_usuario: userId }
        );
        if (existing.length > 0) {
            this.settingsSubject.next(existing[0]);
            return;
        }
        const created = await this.supabaseService.insert<AppSettings>(
            'configuracion_usuario',
            { ...DEFAULT_SETTINGS, id_usuario: userId }
        );
        this.settingsSubject.next(
            created?.[0] || { ...DEFAULT_SETTINGS, id_usuario: userId }
        );
    }

    getSettings(): AppSettings {
        return this.settingsSubject.value;
    }

    previewSettings(settings: Partial<AppSettings>) {
        const newState = {
            ...this.settingsSubject.value,
            ...settings
        };
        this.settingsSubject.next(newState);
    }

    async updateSettings(settings: AppSettings) {
        const user = this.authService.getCurrentUser();
        if (!user) return;

        const payload = {
            moneda: settings.moneda,
            tema: settings.tema,
            color: settings.color,
            id_usuario: user.id
        };

        const existing = await this.supabaseService.select<AppSettings>(
            'configuracion_usuario',
            '*',
            { id_usuario: user.id }
        );

        const saved = existing.length > 0
            ? await this.supabaseService.update<AppSettings>(
                'configuracion_usuario',
                payload,
                { id_usuario: user.id }
            )
            : await this.supabaseService.insert<AppSettings>(
                'configuracion_usuario',
                payload
            );

        // Actualizar el BehaviorSubject después de la operación exitosa de DB
        // Si la DB falla, podría no reflejar el estado real, pero la UI ya cambió
        // La estrategia de fallback depende de los requisitos (p.ej., revertir UI si DB falla)
        this.settingsSubject.next(
            saved?.[0] || { ...settings, id_usuario: user.id }
        );
    }
}