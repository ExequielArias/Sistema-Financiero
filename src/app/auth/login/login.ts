import { Component, signal, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { NgIf, NgClass } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterOutlet, ReactiveFormsModule, NgIf, NgClass],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private fb = inject(FormBuilder);
  private router = inject(Router);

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

  mockUser = {
    email: 'admin@test.com',
    password: '123456'
  };

  login() {

    if (this.loginForm.invalid) return;

    const { email, password } = this.loginForm.value;

    if (email === this.mockUser.email && password === this.mockUser.password) {

      alert('Login correcto');

      this.router.navigate(['/dashboard']);

    } else {

      alert('Credenciales incorrectas');

    }

  }

  register() {

    if (this.registerForm.invalid) return;

    console.log('Usuario registrado', this.registerForm.value);

    alert('Usuario registrado correctamente');

    this.mode.set('login');

    this.registerForm.reset();
  }
}
