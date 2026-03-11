import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface AppSettings {

    nombre: string;
    moneda: string;
    tema: string;
    color: string;

}

@Injectable({
    providedIn: 'root'
})

export class SettingsService {

    private settingsSubject = new BehaviorSubject<AppSettings>({
        nombre: 'Exequiel Arias',
        moneda: 'ARS',
        tema: 'oscuro',
        color: '#6366f1'
    });

    settings$ = this.settingsSubject.asObservable();

    getSettings(): AppSettings {
        return this.settingsSubject.value;
    }

    updateSettings(settings: AppSettings) {
        this.settingsSubject.next(settings);
    }

}