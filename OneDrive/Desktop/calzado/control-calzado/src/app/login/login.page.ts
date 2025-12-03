// src/app/login/login.page.ts
import { Component, NO_ERRORS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import {
  IonContent,
  IonInput,
  IonButton,
  IonItem,
  IonLabel,
  IonCard,
  IonCardContent
} from '@ionic/angular/standalone';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  schemas: [NO_ERRORS_SCHEMA],
  imports: [
    IonContent,
    IonInput,
    IonButton,
    IonItem,
    IonLabel,
    IonCard,
    IonCardContent,
    CommonModule,
    FormsModule,
    RouterModule
  ]
})
export class LoginPage {
  isRegistering = false;
  username = '';
  password = '';
  confirmPassword = '';

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  // ✅ CORREGIDO: ahora valida y autentica
  login() {
    const username = this.username.trim();
    const password = this.password.trim();

    if (!username || !password) {
      alert('Por favor, ingrese usuario y contraseña');
      return;
    }

    if (this.authService.login(username, password)) {
      this.router.navigate(['/home']);
    } else {
      alert('Usuario o contraseña incorrectos.\n\nUsuario predeterminado:\n• Usuario: admin\n• Contraseña: calzado123');
    }
  }

  register() {
    this.isRegistering = true;
    this.username = '';
    this.password = '';
    this.confirmPassword = '';
  }

  doRegister() {
    const username = this.username.trim();
    const password = this.password.trim();
    const confirmPassword = this.confirmPassword.trim();

    if (!username || !password || !confirmPassword) {
      alert('Por favor, complete todos los campos');
      return;
    }
    if (password !== confirmPassword) {
      alert('Las contraseñas no coinciden');
      return;
    }

    const registerResult = this.authService.register(username, password);
    if (registerResult) {
      alert('Registro exitoso. Ahora puede iniciar sesión.');
      this.isRegistering = false;
      this.username = '';
      this.password = '';
      this.confirmPassword = '';
    } else {
      alert('El usuario ya existe');
    }
  }

  cancelRegister() {
    this.isRegistering = false;
    this.username = '';
    this.password = '';
    this.confirmPassword = '';
  }
}