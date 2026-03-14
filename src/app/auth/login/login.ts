import { Component, signal, inject, OnInit } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { NgIf, NgClass } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, NgIf, NgClass],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login implements OnInit {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private authService = inject(AuthService);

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
    // Redirect if already authenticated
    this.authService.user$.subscribe(user => {
      if (user) {
        this.router.navigate(['/dashboard']);
      }
    });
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
      console.error('Login error:', error);
      // Mostrar mensaje específico del error
      if (error.message.includes('Email not confirmed')) {
        this.errorMessage.set('Email no confirmado. Revisa tu bandeja de entrada y confirma tu cuenta.');
      } else if (error.message.includes('Invalid login credentials')) {
        this.errorMessage.set('Credenciales inválidas. Verifica tu email y contraseña.');
      } else {
        this.errorMessage.set(error.message || 'Error al iniciar sesión');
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
      await this.authService.signUp(email!, password!, name || undefined);
      this.errorMessage.set('Usuario registrado. Revisa tu email para verificar la cuenta.');
      this.mode.set('login');
      this.registerForm.reset();
    } catch (error: any) {
      this.errorMessage.set(error.message || 'Error al registrarse');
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
