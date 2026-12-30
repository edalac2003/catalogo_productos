import { Injectable, computed, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { LoginResponse, UsuarioSesion } from './models';

const TOKEN_KEY = 'catalogo-token';
const USER_KEY = 'catalogo-usuario';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly tokenSignal = signal<string | null>(sessionStorage.getItem(TOKEN_KEY));
  private readonly userSignal = signal<UsuarioSesion | null>(this.readUser());

  readonly token = this.tokenSignal.asReadonly();
  readonly user = this.userSignal.asReadonly();
  readonly isLoggedIn = computed(() => Boolean(this.tokenSignal() && this.userSignal()));
  readonly isAdmin = computed(() => this.userSignal()?.rol === 'ADMINISTRADOR');

  constructor(private readonly http: HttpClient, private readonly router: Router) {}

  async login(usuario: string, clave: string): Promise<void> {
    const response = await firstValueFrom(
      this.http.post<LoginResponse>('/api/auth/login', { usuario, clave })
    );
    sessionStorage.setItem(TOKEN_KEY, response.token);
    sessionStorage.setItem(USER_KEY, JSON.stringify(response.usuario));
    this.tokenSignal.set(response.token);
    this.userSignal.set(response.usuario);
  }

  async logout(): Promise<void> {
    try {
      await firstValueFrom(this.http.post('/api/auth/logout', {}));
    } catch {
      // La sesión local se limpia aunque el backend ya no reconozca el token.
    }
    this.clear();
    await this.router.navigateByUrl('/login');
  }

  clear(): void {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
    this.tokenSignal.set(null);
    this.userSignal.set(null);
  }

  private readUser(): UsuarioSesion | null {
    const raw = sessionStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) as UsuarioSesion : null;
  }
}
