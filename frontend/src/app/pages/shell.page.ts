import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-shell-page',
  imports: [RouterOutlet, RouterLink],
  template: `
    <header class="sticky top-0 z-20 border-b border-line bg-white/95 shadow-sm backdrop-blur">
      <div class="mx-auto flex w-[min(1200px,calc(100%-32px))] flex-col gap-3 py-3 md:flex-row md:items-center md:justify-between">
        <div class="flex items-center gap-3">
          <span class="grid h-10 w-10 place-items-center rounded-full bg-primary text-sm font-bold text-white">CP</span>
          <div>
            <strong class="text-lg font-semibold">Catálogo de productos</strong>
            <p class="text-sm text-muted">Granizados, malteadas, cócteles y bebidas</p>
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <span class="rounded-full bg-banner px-3 py-2 text-sm text-muted">
            {{ auth.user()?.nombreCompleto }} · {{ auth.isAdmin() ? 'Administrador' : 'Consulta' }}
          </span>
          <a routerLink="/" class="rounded-md px-3 py-2 text-sm font-medium hover:bg-page">Catálogo</a>
          @if (auth.isAdmin()) {
            <a routerLink="/admin" class="rounded-md px-3 py-2 text-sm font-medium hover:bg-page">Administrar</a>
          }
          <button class="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark" type="button" (click)="auth.logout()">
            Salir
          </button>
        </div>
      </div>
    </header>
    <main class="mx-auto w-[min(1200px,calc(100%-32px))] py-6">
      <router-outlet />
    </main>
  `
})
export class ShellPage {
  constructor(readonly auth: AuthService) {}
}
