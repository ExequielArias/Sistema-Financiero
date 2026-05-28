import { NgClass, NgIf } from '@angular/common';
import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, NgIf, NgClass],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private authService = inject(AuthService);
  private destroy$ = new Subject<void>();

  protected readonly title = signal('Sistema Financiero');

  mode = signal<'login' | 'register'>('login');

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]]
  });

  registerForm = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  loading = signal(false);
  errorMessage = signal('');
  showPassword = signal(false);

  ngOnInit() {
    this.authService.user$
      .pipe(takeUntil(this.destroy$))
      .subscribe(user => {
        if (user) {
          this.router.navigate(['/dashboard']);
        }
      });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  async login() {
    if (this.loginForm.invalid) return;

    this.loading.set(true);
    this.errorMessage.set('');

    try {
      const { email, password } = this.loginForm.value;
      await this.authService.signIn(email!, password!);
      this.router.navigate(['/dashboard']);
    } catch (error: any) {
      if (error.message?.includes('Email not confirmed')) {
        this.errorMessage.set('Email no confirmado. Revisa tu bandeja de entrada y confirma tu cuenta.');
      } else if (error.message?.includes('Invalid login credentials')) {
        this.errorMessage.set('Credenciales invalidas. Verifica tu email y contrasena.');
      } else {
        this.errorMessage.set(error.message || 'Error al iniciar sesion');
      }
    } finally {
      this.loading.set(false);
    }
  }

  async register() {
    if (this.registerForm.invalid) return;
    this.loading.set(true);
    this.errorMessage.set('');
    try {
      const { email, password, name } = this.registerForm.value;
      await this.authService.signUp(
        email!,
        password!,
        name || undefined
      );
      this.errorMessage.set(
        'Usuario registrado correctamente. Revisa tu email para verificar la cuenta.'
      );
      this.mode.set('login');
      this.registerForm.reset();
    } catch (error: any) {
      console.error('Error en registro:', error);
      if (
        error?.message?.includes('User already registered') ||
        error?.message?.includes('already registered')
      ) {
        this.errorMessage.set(
          'Este correo electrónico ya está registrado.'
        );
      } else if (
        error?.message?.includes('Password should be at least')
      ) {
        this.errorMessage.set(
          'La contraseña debe tener al menos 6 caracteres.'
        );
      } else if (
        error?.message?.includes('Invalid email')
      ) {
        this.errorMessage.set(
          'El correo electrónico no es válido.'
        );
      } else if (
        error?.message?.includes('signup') ||
        error?.message?.includes('Database error')
      ) {
        this.errorMessage.set(
          'Hubo un problema al crear la cuenta. Intenta nuevamente.'
        );
      } else {
        this.errorMessage.set(
          error?.message || 'Error al registrarse'
        );
      }
    } finally {
      this.loading.set(false);
    }
  }

  toggleMode() {
    this.mode.update(m => m === 'login' ? 'register' : 'login');
    this.errorMessage.set('');
  }

  togglePassword() {
    this.showPassword.update(show => !show);
  }
}
