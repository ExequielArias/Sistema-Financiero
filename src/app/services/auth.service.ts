import { Injectable } from '@angular/core';
import { SupabaseService } from './supabase.service';
import { BehaviorSubject } from 'rxjs';

export interface User {
    id: string;
    email: string;
    name?: string;
}

@Injectable({
    providedIn: 'root'
})
export class AuthService {

    private userSubject = new BehaviorSubject<User | null>(null);
    user$ = this.userSubject.asObservable();

    constructor(private supabaseService: SupabaseService) {
        this.initializeAuth();
    }

    private async initializeAuth() {
        try {
            const user = await this.supabaseService.getCurrentUser();

            if (user) {
                this.userSubject.next({
                    id: user.id,
                    email: user.email!,
                    name: user.user_metadata?.['name']
                });
            }
        } catch {
            this.userSubject.next(null);
        }

        this.supabaseService.onAuthStateChange((event, session) => {
            if (session?.user) {
                this.userSubject.next({
                    id: session.user.id,
                    email: session.user.email!,
                    name: session.user.user_metadata?.['name']
                });
            } else {
                this.userSubject.next(null);
            }
        });
    }

    async signUp(email: string, password: string, name?: string) {
        try {
            const data = await this.supabaseService.signUp(
                email,
                password,
                name ? { data: { name } } : undefined
            );

            const user = data.user;

            if (user) {
                await this.supabaseService.insert('usuarios', {
                    id: user.id,
                    nombre_usuario: name || 'Usuario'
                });
            }

            return data;

        } catch (error) {
            throw error;
        }
    }

    async signIn(email: string, password: string) {
        try {
            return await this.supabaseService.signIn(email, password);
        } catch (error) {
            throw error;
        }
    }

    async signOut() {
        try {
            await this.supabaseService.signOut();
        } catch (error) {
            throw error;
        }
    }

    getCurrentUser(): User | null {
        return this.userSubject.value;
    }

    isAuthenticated(): boolean {
        return this.userSubject.value !== null;
    }
}
