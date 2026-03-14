import { Injectable } from '@angular/core';
import { SupabaseService } from './supabase.service';
import { AuthService } from './auth.service';
import { BehaviorSubject } from 'rxjs';

export interface AppSettings {
    id?: number;
    nombre: string;
    moneda: string;
    tema: string;
    color: string;
    user_id: string;
}

@Injectable({
    providedIn: 'root'
})
export class SettingsService {

    private settingsSubject = new BehaviorSubject<AppSettings>({
        nombre: 'Usuario',
        moneda: 'ARS',
        tema: 'claro',
        color: '#6366f1',
        user_id: ''
    });

    settings$ = this.settingsSubject.asObservable();

    constructor(private supabaseService: SupabaseService, private authService: AuthService) {
        this.authService.user$.subscribe(user => {
            if (user) {
                this.loadSettings(user.id);
            } else {
                this.settingsSubject.next({
                    nombre: 'Usuario',
                    moneda: 'ARS',
                    tema: 'claro',
                    color: '#6366f1',
                    user_id: ''
                });
            }
        });
    }

    private async loadSettings(userId: string) {
        try {
            const settings = await this.supabaseService.select('ajustes', '*', { user_id: userId });
            if (settings.length > 0) {
                this.settingsSubject.next(settings[0]);
            } else {
                // Create default settings with user's name
                const user = this.authService.getCurrentUser();
                const defaultSettings = {
                    nombre: user?.name || 'Usuario',
                    moneda: 'ARS',
                    tema: 'claro',
                    color: '#6366f1',
                    user_id: userId
                };
                await this.supabaseService.insert('ajustes', defaultSettings);
                this.settingsSubject.next(defaultSettings);
            }
        } catch (error) {
            console.error('Error loading settings:', error);
        }
    }

    getSettings(): AppSettings {
        return this.settingsSubject.value;
    }

    async updateSettings(settings: AppSettings) {
        const user = this.authService.getCurrentUser();
        if (!user) return;

        try {
            const existing = await this.supabaseService.select('ajustes', '*', { user_id: user.id });
            if (existing.length > 0) {
                await this.supabaseService.update('ajustes', { ...settings, user_id: user.id }, { id: existing[0].id });
            } else {
                await this.supabaseService.insert('ajustes', { ...settings, user_id: user.id });
            }
            this.settingsSubject.next({ ...settings, user_id: user.id });
        } catch (error) {
            console.error('Error updating settings:', error);
        }
    }
}