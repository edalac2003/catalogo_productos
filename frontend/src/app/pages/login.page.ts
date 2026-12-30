import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-login-page',
  imports: [FormsModule],
  template: `
    <section class="grid min-h-screen place-items-center p-6">
      <form class="card-panel w-full max-w-md p-8" (ngSubmit)="ingresar()">
        <div class="mb-5 flex items-center gap-3">
          <span class="grid h-11 w-11 place-items-center rounded-full bg-primary font-bold text-white">CP</span>
          <div>
            <h1 class="text-2xl font-semibold">Catálogo de productos</h1>
            <p class="text-sm text-muted">Ingresa para consultar el catálogo.</p>
          </div>
        </div>

        <label class="mt-4 block text-sm font-semibold" for="usuario">Usuario</label>
        <input id="usuario" name="usuario" [(ngModel)]="usuario" required
               class="mt-1 w-full rounded-md border border-line bg-white px-3 py-2.5 outline-none focus:border-primary">

        <label class="mt-4 block text-sm font-semibold" for="clave">Contraseña</label>
        <input id="clave" name="clave" type="password" [(ngModel)]="clave" required
               class="mt-1 w-full rounded-md border border-line bg-white px-3 py-2.5 outline-none focus:border-primary">

        <p class="mt-3 min-h-5 text-sm text-error">{{ error() }}</p>
        <button class="w-full rounded-md bg-primary px-4 py-2.5 font-semibold text-white hover:bg-primary-dark" type="submit">
          Ingresar
        </button>

        <div class="mt-5 rounded-md bg-banner p-3 text-sm text-muted">
          <strong>Usuarios de demostración</strong><br>
          Administrador: <code>admin</code> / <code>Admin123*</code><br>
          Consulta: <code>consulta</code> / <code>Consulta123*</code>
        </div>
      </form>
    </section>
  `
})
export class LoginPage {
  usuario = '';
  clave = '';
  error = signal('');

  constructor(private readonly auth: AuthService, private readonly router: Router) {}

  async ingresar(): Promise<void> {
    this.error.set('');
    try {
      await this.auth.login(this.usuario.trim(), this.clave);
      await this.router.navigateByUrl('/');
    } catch (err: unknown) {
      const mensaje = (err as { error?: { mensaje?: string } })?.error?.mensaje;
      this.error.set(mensaje || 'No fue posible iniciar sesión.');
    }
  }
}
