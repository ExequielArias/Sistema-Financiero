import { Injectable } from '@angular/core';
import { SupabaseClient, User, createClient } from '@supabase/supabase-js';
import { Observable, from } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class SupabaseService {

    private supabase: SupabaseClient;

    constructor() {
        this.supabase = createClient(
            environment.supabaseUrl,
            environment.supabaseAnonKey
        );
    }

    async select<T>(table: string, columns: string = '*', filters?: Record<string, any>): Promise<T[]> {
        let query = this.supabase.from(table).select(columns);

        if (filters) {
            Object.keys(filters).forEach(key => {
                query = query.eq(key, filters[key]);
            });
        }

        const { data, error } = await this.withTimeout(query, `select ${table}`);

        if (error) throw error;

        return data as T[];
    }

    async insert<T>(table: string, values: Partial<T>): Promise<T[]> {
        const { data, error } = await this.withTimeout(this.supabase
            .from(table)
            .insert(values)
            .select(), `insert ${table}`);

        if (error) throw error;

        return data as T[];
    }

    async insertOnly<T>(table: string, values: Partial<T>): Promise<void> {
        const { error } = await this.withTimeout(
            this.supabase.from(table).insert(values),
            `insert ${table}`
        );

        if (error) throw error;
    }

    async update<T>(table: string, values: Partial<T>, filters: Record<string, any>): Promise<T[]> {
        let query = this.supabase.from(table).update(values);

        Object.keys(filters).forEach(key => {
            query = query.eq(key, filters[key]);
        });

        const { data, error } = await this.withTimeout(query.select(), `update ${table}`);

        if (error) throw error;

        return data as T[];
    }

    async delete<T>(table: string, filters: Record<string, any>): Promise<T[]> {
        let query = this.supabase.from(table).delete();

        Object.keys(filters).forEach(key => {
            query = query.eq(key, filters[key]);
        });

        const { data, error } = await this.withTimeout(query.select(), `delete ${table}`);

        if (error) throw error;

        return data as T[];
    }

    async deleteOnly<T>(table: string, filters: Record<string, any>): Promise<void> {
        let query = this.supabase.from(table).delete();

        Object.keys(filters).forEach(key => {
            query = query.eq(key, filters[key]);
        });

        const { error } = await this.withTimeout(query, `delete ${table}`);

        if (error) throw error;
    }

    async upsert<T>(table: string, data: Partial<T>): Promise<T[]> {
        const { data: result, error } = await this.withTimeout(this.supabase
            .from(table)
            .upsert(data, { onConflict: 'id_usuario' })
            .select(), `upsert ${table}`);

        if (error) throw error;

        return (result as T[]) || [];
    }

    select$<T>(table: string, columns: string = '*', filters?: Record<string, any>): Observable<T[]> {
        return from(this.select<T>(table, columns, filters));
    }

    async signUp(email: string, password: string, options?: any) {

        const { data, error } = await this.supabase.auth.signUp({
            email,
            password,
            options
        });

        if (error) {
            console.error('SUPABASE SIGNUP ERROR:', error);
            throw error;
        }

        console.log('SUPABASE SIGNUP OK:', data);

        return data;
    }

    async signIn(email: string, password: string) {
        const { data, error } = await this.supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) throw error;

        return data;
    }

    async signOut() {
        const { error } = await this.supabase.auth.signOut();

        if (error) throw error;
    }

    async getCurrentUser(): Promise<User | null> {
        const { data, error } = await this.supabase.auth.getUser();

        if (error) {
            if (error.message?.includes('Auth session missing')) {
                return null;
            }
            throw error;
        }

        return data.user;
    }

    onAuthStateChange(callback: (event: string, session: any) => void) {
        return this.supabase.auth.onAuthStateChange(callback);
    }

    private async withTimeout<T>(operation: PromiseLike<T>, label: string): Promise<T> {
        const timeoutMs = 12000;
        let timeoutId: ReturnType<typeof setTimeout>;

        const timeout = new Promise<never>((_, reject) => {
            timeoutId = setTimeout(
                () => reject(new Error(`La operacion "${label}" tardo demasiado. Intenta nuevamente.`)),
                timeoutMs
            );
        });

        try {
            return await Promise.race([operation, timeout]);
        } finally {
            clearTimeout(timeoutId!);
        }
    }
}
