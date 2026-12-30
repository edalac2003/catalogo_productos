import { Component, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../auth.service';
import { CatalogService } from '../catalog.service';
import { Producto } from '../models';

@Component({
  selector: 'app-product-detail-page',
  imports: [RouterLink],
  template: `
    <section class="mb-6 overflow-hidden rounded-md bg-banner px-6 py-4">
      <h1 class="text-xl font-semibold">Ficha del producto</h1>
      <p class="text-sm text-muted">Home · Catálogo · Detalle</p>
    </section>

    <a routerLink="/" class="inline-flex rounded-md border border-line bg-white px-4 py-2 text-sm font-semibold hover:bg-page">Volver al catálogo</a>

    @if (error()) {
      <p class="mt-4 text-error">{{ error() }}</p>
    } @else if (producto(); as item) {
      <article class="card-panel mt-4 grid gap-7 p-5 lg:grid-cols-2">
        <div>
          <img class="h-80 w-full rounded-md object-cover" [src]="imagenActiva()" [alt]="item.nombre">
          <div class="mt-3 flex flex-wrap gap-2">
            @for (imagen of item.imagenes; track imagen.ruta) {
              <button type="button" class="h-[72px] w-[72px] overflow-hidden rounded-md border-2"
                      [class]="imagenActiva() === imagen.ruta ? 'border-primary' : 'border-transparent'"
                      (click)="imagenActiva.set(imagen.ruta)">
                <img class="h-full w-full object-cover" [src]="imagen.ruta" [alt]="imagen.textoAlt || item.nombre">
              </button>
            }
          </div>
        </div>
        <div>
          <p class="text-sm text-muted">{{ item.categoriaNombre }} · {{ item.codigo }}</p>
          <h2 class="mt-2 text-3xl font-semibold">{{ item.nombre }}</h2>
          <p class="mt-2 text-muted">{{ item.descripcion }}</p>
          <p class="mt-2 text-xl font-semibold">{{ precio(item.precio) }}</p>
          <div class="mt-2 flex gap-2">
            @if (!item.activo) {
              <span class="rounded-full bg-red-100 px-2 py-0.5 text-xs font-bold text-red-800">Inhabilitado</span>
            }
            @if (item.contieneAlcohol) {
              <span class="rounded-full bg-[#fff4e5] px-2 py-0.5 text-xs font-semibold text-warning">Con licor</span>
            }
          </div>

          @if (auth.isAdmin()) {
            <div class="mt-4 flex gap-2">
              <a [routerLink]="['/admin']" [queryParams]="{ edit: item.id }" class="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white">Editar</a>
            </div>
          }

          <div class="mt-4 grid gap-2 sm:grid-cols-2">
            <div class="rounded-md bg-page p-3"><span class="block text-xs text-muted">Presentación</span>{{ item.presentacion || '—' }}</div>
            <div class="rounded-md bg-page p-3"><span class="block text-xs text-muted">Volumen</span>{{ item.volumenMl ? item.volumenMl + ' ml' : '—' }}</div>
            <div class="rounded-md bg-page p-3"><span class="block text-xs text-muted">Porciones</span>{{ item.porciones || 1 }}</div>
            <div class="rounded-md bg-page p-3"><span class="block text-xs text-muted">Tiempo de preparación</span>{{ item.tiempoPreparacionMin ? item.tiempoPreparacionMin + ' min' : '—' }}</div>
            <div class="rounded-md bg-page p-3"><span class="block text-xs text-muted">Temperatura de servicio</span>{{ item.temperaturaServicio || '—' }}</div>
            <div class="rounded-md bg-page p-3"><span class="block text-xs text-muted">Graduación alcohólica</span>{{ item.graduacionAlcoholica || 'No aplica' }}</div>
            <div class="rounded-md bg-page p-3"><span class="block text-xs text-muted">Alérgenos</span>{{ item.alergenos || 'Ninguno declarado' }}</div>
            <div class="rounded-md bg-page p-3"><span class="block text-xs text-muted">Licor</span>{{ item.contieneAlcohol ? 'Sí' : 'No' }}</div>
          </div>

          <div class="mt-4 rounded-md bg-page p-4">
            <h3 class="font-semibold">Ficha técnica</h3>
            <p class="mt-2"><strong>Ingredientes:</strong> {{ item.ingredientes || '—' }}</p>
            <p class="mt-1"><strong>Preparación:</strong> {{ item.notasPreparacion || '—' }}</p>
          </div>
          <div class="mt-4 rounded-md bg-page p-4">
            <h3 class="font-semibold">Observaciones</h3>
            <p class="mt-2">{{ item.observaciones || 'Sin observaciones.' }}</p>
          </div>
        </div>
      </article>
    }
  `
})
export class ProductDetailPage {
  producto = signal<Producto | null>(null);
  imagenActiva = signal('');
  error = signal('');

  constructor(
    route: ActivatedRoute,
    catalog: CatalogService,
    readonly auth: AuthService
  ) {
    const id = Number(route.snapshot.paramMap.get('id'));
    void catalog.producto(id).then((producto) => {
      this.producto.set(producto);
      this.imagenActiva.set(producto.imagenes.find((img) => img.esPrincipal)?.ruta || producto.imagenes[0]?.ruta || '');
    }).catch(() => this.error.set('No fue posible cargar la ficha del producto.'));
  }

  precio(valor: number): string {
    return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(valor);
  }
}
