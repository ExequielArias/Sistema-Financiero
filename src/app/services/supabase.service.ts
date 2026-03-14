import { Injectable } from '@angular/core'
import { createClient, SupabaseClient } from '@supabase/supabase-js'
import { Observable, from } from 'rxjs'

@Injectable({
    providedIn: 'root'
})
export class SupabaseService {

    private supabase: SupabaseClient

    constructor() {
        this.supabase = createClient(
            'https://voohobgoyohpbqbqdtlx.supabase.co',
            'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZvb2hvYmdveW9ocGJxYnFkdGx4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMxODkxMzQsImV4cCI6MjA4ODc2NTEzNH0.fD4K0WOgo5XXZbWtd7g8RGaMHAAx_X3GrpiJ0naI1dI'
        )
    }

    // Métodos genéricos para CRUD
    async select(table: string, columns: string = '*', filters?: any): Promise<any[]> {
        let query = this.supabase.from(table).select(columns)
        if (filters) {
            Object.keys(filters).forEach(key => {
                query = query.eq(key, filters[key])
            })
        }
        const { data, error } = await query
        if (error) throw error
        return data || []
    }

    async insert(table: string, data: any): Promise<any> {
        const { data: result, error } = await this.supabase.from(table).insert(data).select()
        if (error) throw error
        return result
    }

    async update(table: string, data: any, filters: any): Promise<any> {
        let query = this.supabase.from(table).update(data)
        Object.keys(filters).forEach(key => {
            query = query.eq(key, filters[key])
        })
        const { data: result, error } = await query.select()
        if (error) throw error
        return result
    }

    async delete(table: string, filters: any): Promise<void> {
        let query = this.supabase.from(table).delete()
        Object.keys(filters).forEach(key => {
            query = query.eq(key, filters[key])
        })
        const { error } = await query
        if (error) throw error
    }

    // Observable wrappers
    select$(table: string, columns: string = '*', filters?: any): Observable<any[]> {
        return from(this.select(table, columns, filters))
    }

    // Auth methods
    async signUp(email: string, password: string, options?: any) {
        const { data, error } = await this.supabase.auth.signUp({
            email,
            password,
            options
        })
        if (error) throw error
        return data
    }

    async signIn(email: string, password: string) {
        const { data, error } = await this.supabase.auth.signInWithPassword({
            email,
            password,
        })
        if (error) throw error
        return data
    }

    async signOut() {
        const { error } = await this.supabase.auth.signOut()
        if (error) throw error
    }

    getCurrentUser() {
        return this.supabase.auth.getUser()
    }

    onAuthStateChange(callback: (event: string, session: any) => void) {
        return this.supabase.auth.onAuthStateChange(callback)
    }
}