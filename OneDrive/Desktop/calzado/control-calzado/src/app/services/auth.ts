import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly TOKEN_KEY = 'auth_token';
  private _isAuthenticated = false;

  constructor() {
    this._isAuthenticated = localStorage.getItem(this.TOKEN_KEY) === 'logged_in';
  }

  login(username: string, password: string): boolean {
    const trimmedUsername = username.trim();
    const trimmedPassword = password.trim();

    if (trimmedUsername === 'admin' && trimmedPassword === 'calzado123') {
      localStorage.setItem(this.TOKEN_KEY, 'logged_in');
      this._isAuthenticated = true;
      return true;
    }

    const users = this.getUsers();
    const user = users.find(
      u => u.username === trimmedUsername && u.password === trimmedPassword
    );

    if (user) {
      localStorage.setItem(this.TOKEN_KEY, 'logged_in');
      this._isAuthenticated = true;
      return true;
    }

    return false;
  }

  register(username: string, password: string): boolean {
    const trimmedUsername = username.trim();
    const trimmedPassword = password.trim();

    const users = this.getUsers();
    if (users.some(u => u.username === trimmedUsername)) {
      return false;
    }

    users.push({ username: trimmedUsername, password: trimmedPassword });
    localStorage.setItem('users', JSON.stringify(users));
    return true;
  }

  private getUsers(): { username: string; password: string }[] {
    const usersStr = localStorage.getItem('users');
    return usersStr ? JSON.parse(usersStr) : [];
  }

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    this._isAuthenticated = false;
  }

  isAuthenticated(): boolean {
    return this._isAuthenticated;
  }
}