import { Injectable } from '@angular/core';
import { SupabaseService } from './supabase.service';
import { BehaviorSubject, Observable } from 'rxjs';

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
        // Check if user is already logged in
        const { data: { user } } = await this.supabaseService.getCurrentUser();
        if (user) {
            this.userSubject.next({ 
                id: user.id, 
                email: user.email!, 
                name: user.user_metadata?.['name'] 
            });
        }

        // Listen for auth changes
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
            console.log('Attempting signUp for:', email);
            const data = await this.supabaseService.signUp(email, password, name ? { data: { name } } : undefined);
            console.log('SignUp response:', data);
            return data;
        } catch (error) {
            console.error('SignUp error:', error);
            throw error;
        }
    }

    async signIn(email: string, password: string) {
        try {
            console.log('Attempting signIn for:', email);
            const data = await this.supabaseService.signIn(email, password);
            console.log('SignIn response:', data);
            return data;
        } catch (error) {
            console.error('SignIn error:', error);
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