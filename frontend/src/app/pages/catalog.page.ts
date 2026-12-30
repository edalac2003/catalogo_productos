import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../auth.service';
import { CatalogService } from '../catalog.service';
import { Categoria, Producto } from '../models';

@Component({
  selector: 'app-catalog-page',
  imports: [FormsModule, RouterLink],
  template: `
    <section class="mb-6 overflow-hidden rounded-md bg-banner px-6 py-4">
      <h1 class="text-xl font-semibold">Catálogo</h1>
      <p class="text-sm text-muted">Home · Catálogo de productos</p>
    </section>

    <div class="card-panel mb-6 space-y-3 p-4">
      <input class="w-full rounded-md border border-line bg-white px-3 py-2.5 outline-none focus:border-primary" type="search"
             placeholder="Buscar por nombre, código o ingrediente"
             [ngModel]="busqueda()" (ngModelChange)="busqueda.set($event)">
      <div class="grid grid-cols-2 gap-3">
        <label class="block text-sm font-semibold">
          Productos
          <select class="mt-1 w-full rounded-md border border-line bg-white px-3 py-2.5 font-normal outline-none focus:border-primary"
                  [ngModel]="categoriaSelect()" (ngModelChange)="cambiarCategoria($event)">
            <option value="todas">Todas las categorías</option>
            @for (cat of categorias(); track cat.id) {
              <option [value]="cat.id">{{ cat.nombre }}</option>
            }
          </select>
        </label>
        <label class="block text-sm font-semibold">
          Tipo
          <select class="mt-1 w-full rounded-md border border-line bg-white px-3 py-2.5 font-normal outline-none focus:border-primary"
                  [ngModel]="alcohol()" (ngModelChange)="alcohol.set($event)">
            <option value="todos">Todos</option>
            <option value="sin">Sin licor</option>
            <option value="con">Con licor</option>
          </select>
        </label>
      </div>
    </div>

    @if (error()) {
      <p class="text-error">{{ error() }}</p>
    } @else if (!grupos().length) {
      <p class="py-10 text-center text-muted">No hay productos para mostrar con los filtros actuales.</p>
    } @else {
      @for (grupo of grupos(); track grupo.categoria.id) {
        <section class="mb-9">
          <h2 class="text-xl font-semibold">{{ grupo.categoria.nombre }}</h2>
          <p class="mb-4 text-sm text-muted">{{ grupo.categoria.descripcion }}</p>
          <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            @for (producto of grupo.productos; track producto.id) {
              <article class="card-shop group relative cursor-pointer">
                <div class="relative">
                  <a [routerLink]="['/productos', producto.id]" class="block">
                    <img class="h-[268px] w-full object-cover"
                         [src]="imagenPrincipal(producto)" [alt]="producto.nombre">
                  </a>
                  <div class="absolute -bottom-[14px] right-[10px] z-10 flex items-center gap-2.5">
                    @if (auth.isAdmin()) {
                      <button class="fab bg-error" type="button" title="Inhabilitar" (click)="inhabilitar(producto, $event)">
                        <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8">
                          <path d="M4 7h16M10 11v6M14 11v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"/>
                        </svg>
                      </button>
                      <button class="fab bg-primary" type="button" title="Editar" (click)="editar(producto, $event)">
                        <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8">
                          <path d="M4 20h4l10.5-10.5a2.8 2.8 0 1 0-4-4L4 16v4zM13.5 6.5l4 4"/>
                        </svg>
                      </button>
                    } @else {
                      <a class="fab bg-primary" [routerLink]="['/productos', producto.id]" title="Ver ficha">
                        <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8">
                          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/>
                          <circle cx="12" cy="12" r="3"/>
                        </svg>
                      </a>
                    }
                  </div>
                </div>
                <div class="px-4 pb-6 pt-5">
                  <h3 class="truncate text-base font-semibold">{{ producto.nombre }}</h3>
                  <div class="mt-1 flex items-center justify-between gap-2">
                    <p class="font-semibold">{{ precio(producto.precio) }}</p>
                    @if (producto.contieneAlcohol) {
                      <span class="rounded-full bg-[#fff4e5] px-2 py-0.5 text-xs font-semibold text-warning">Con licor</span>
                    } @else {
                      <span class="rounded-full bg-[#e8f7ff] px-2 py-0.5 text-xs font-semibold text-secondary">Sin licor</span>
                    }
                  </div>
                  <p class="mt-2 line-clamp-2 text-sm text-muted">{{ producto.descripcion }}</p>
                </div>
              </article>
            }
          </div>
        </section>
      }
    }
  `
})
export class CatalogPage {
  categorias = signal<Categoria[]>([]);
  productos = signal<Producto[]>([]);
  categoriaId = signal<'todas' | number>('todas');
  busqueda = signal('');
  alcohol = signal<'todos' | 'sin' | 'con'>('todos');
  error = signal('');

  categoriaSelect(): string {
    return String(this.categoriaId());
  }

  cambiarCategoria(valor: string): void {
    this.categoriaId.set(valor === 'todas' ? 'todas' : Number(valor));
  }

  grupos = computed(() => {
    const texto = this.busqueda().trim().toLowerCase();
    const alcohol = this.alcohol();
    const filtrados = this.productos().filter((producto) => {
      const categoriaOk = this.categoriaId() === 'todas' || producto.categoriaId === this.categoriaId();
      const alcoholOk = alcohol === 'todos'
        || (alcohol === 'con' && producto.contieneAlcohol)
        || (alcohol === 'sin' && !producto.contieneAlcohol);
      const haystack = `${producto.nombre} ${producto.codigo} ${producto.ingredientes} ${producto.descripcion}`.toLowerCase();
      return categoriaOk && alcoholOk && (!texto || haystack.includes(texto));
    });

    return this.categorias()
      .filter((cat) => this.categoriaId() === 'todas' || cat.id === this.categoriaId())
      .map((categoria) => ({
        categoria,
        productos: filtrados.filter((producto) => producto.categoriaId === categoria.id)
      }))
      .filter((grupo) => grupo.productos.length);
  });

  constructor(
    readonly auth: AuthService,
    private readonly catalog: CatalogService,
    private readonly router: Router
  ) {
    void this.cargar();
  }

  imagenPrincipal(producto: Producto): string {
    return producto.imagenes.find((img) => img.esPrincipal)?.ruta || producto.imagenes[0]?.ruta || '';
  }

  precio(valor: number): string {
    return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(valor);
  }

  editar(producto: Producto, event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    if (!this.auth.isAdmin()) return;
    void this.router.navigate(['/admin'], { queryParams: { edit: producto.id } });
  }

  async inhabilitar(producto: Producto, event: Event): Promise<void> {
    event.preventDefault();
    event.stopPropagation();
    if (!this.auth.isAdmin()) return;
    if (!confirm(`¿Inhabilitar ${producto.nombre}?`)) return;
    await this.catalog.cambiarEstado(producto.id, false);
    await this.cargar();
  }

  private async cargar(): Promise<void> {
    try {
      const [categorias, productos] = await Promise.all([
        this.catalog.categorias(),
        this.catalog.productos(false)
      ]);
      this.categorias.set(categorias);
      this.productos.set(productos);
    } catch {
      this.error.set('No fue posible cargar el catálogo.');
    }
  }
}
