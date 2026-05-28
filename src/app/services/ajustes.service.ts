// ajustes.service.ts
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
        // Aplicar tema por defecto al arrancar
        this.applyTheme(DEFAULT_SETTINGS.tema);
        this.applyAccentColor(DEFAULT_SETTINGS.color);

        this.authService.user$.subscribe(user => {
            if (user) {
                this.loadSettings(user.id);
            } else {
                this.settingsSubject.next(DEFAULT_SETTINGS);
                this.applyTheme(DEFAULT_SETTINGS.tema);
                this.applyAccentColor(DEFAULT_SETTINGS.color);
            }
        });
    }

    private async loadSettings(userId: string) {
        try {
            const existing = await this.supabaseService.select<AppSettings>(
                'configuracion_usuario',
                '*',
                { id_usuario: userId }
            );

            if (existing.length > 0) {
                this.settingsSubject.next(existing[0]);
                // CORRECCIÓN: aplicar el tema guardado al cargar
                this.applyTheme(existing[0].tema);
                this.applyAccentColor(existing[0].color);
                return;
            }

            const created = await this.supabaseService.insert<AppSettings>(
                'configuracion_usuario',
                { ...DEFAULT_SETTINGS, id_usuario: userId }
            );
            const newSettings = created?.[0] || { ...DEFAULT_SETTINGS, id_usuario: userId };
            this.settingsSubject.next(newSettings);
            this.applyTheme(newSettings.tema);
            this.applyAccentColor(newSettings.color);
        } catch (error) {
            console.error('Error loading settings:', error);
            this.applyTheme(this.settingsSubject.value.tema);
        }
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
        // CORRECCIÓN: aplicar cambios de tema/color en tiempo real
        if (settings.tema !== undefined) {
            this.applyTheme(settings.tema);
        }
        if (settings.color !== undefined) {
            this.applyAccentColor(settings.color);
        }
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

        const savedSettings = saved?.[0] || { ...settings, id_usuario: user.id };
        this.settingsSubject.next(savedSettings);
        this.applyTheme(savedSettings.tema);
        this.applyAccentColor(savedSettings.color);
    }

    // CORRECCIÓN: aplica/remueve la clase 'dark' en el elemento raíz del documento.
    // Tailwind usa esta clase para activar todas las variantes 'dark:'.
    private applyTheme(tema: string) {
        if (tema === 'oscuro') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }

    // Aplica el color de acento como variable CSS global
    private applyAccentColor(color: string) {
        document.documentElement.style.setProperty('--color-accent', color);
    }
}