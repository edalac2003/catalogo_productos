import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CatalogService } from '../catalog.service';
import { Categoria, ImagenProducto, Producto, ProductoRequest } from '../models';

@Component({
  selector: 'app-admin-page',
  imports: [FormsModule],
  template: `
    <section class="mb-6 overflow-hidden rounded-md bg-banner px-6 py-4">
      <h1 class="text-xl font-semibold">Administrar productos</h1>
      <p class="text-sm text-muted">Home · Catálogo · Administración</p>
    </section>

    <div class="mb-4 flex flex-wrap items-center gap-3">
      <button class="rounded-md bg-primary px-4 py-2 font-semibold text-white hover:bg-primary-dark" type="button" (click)="abrirFormulario()">
        Nuevo producto
      </button>
      <label class="flex items-center gap-2 text-sm">
        <input type="checkbox" [(ngModel)]="mostrarInactivos" (ngModelChange)="cargar()">
        Mostrar inhabilitados
      </label>
    </div>

    @if (error()) {
      <p class="mb-3 text-error">{{ error() }}</p>
    }

    <div class="card-panel overflow-auto">
      <table class="w-full text-left">
        <thead class="bg-page text-sm">
          <tr>
            <th class="p-3">Código</th>
            <th class="p-3">Producto</th>
            <th class="p-3">Categoría</th>
            <th class="p-3">Precio</th>
            <th class="p-3">Estado</th>
            <th class="p-3">Acciones</th>
          </tr>
        </thead>
        <tbody>
          @for (producto of productos(); track producto.id) {
            <tr class="border-t border-line">
              <td class="p-3">{{ producto.codigo }}</td>
              <td class="p-3">{{ producto.nombre }}</td>
              <td class="p-3">{{ producto.categoriaNombre }}</td>
              <td class="p-3">{{ precio(producto.precio) }}</td>
              <td class="p-3">
                <span class="rounded-full px-2 py-0.5 text-xs font-bold"
                      [class]="producto.activo ? 'bg-[#e6fffa] text-success' : 'bg-red-100 text-red-800'">
                  {{ producto.activo ? 'Activo' : 'Inhabilitado' }}
                </span>
              </td>
              <td class="p-3">
                <div class="flex flex-wrap gap-2">
                  <button class="rounded-md bg-primary px-3 py-1 text-sm text-white" type="button" (click)="abrirFormulario(producto)">Editar</button>
                  <button class="rounded-md px-3 py-1 text-sm text-white"
                          [class]="producto.activo ? 'bg-error' : 'bg-success'"
                          type="button" (click)="cambiarEstado(producto)">
                    {{ producto.activo ? 'Inhabilitar' : 'Habilitar' }}
                  </button>
                </div>
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>

    @if (formularioVisible()) {
      <div class="fixed inset-0 z-40 grid place-items-center bg-black/50 p-4">
        <form class="card-panel max-h-[92vh] w-full max-w-3xl overflow-auto p-5" (ngSubmit)="guardar()">
          <h2 class="text-2xl font-semibold">{{ editandoId() ? 'Editar producto' : 'Nuevo producto' }}</h2>
          <div class="mt-4 grid gap-3 md:grid-cols-2">
            <label class="text-sm font-semibold">Código<input class="mt-1 w-full rounded-md border border-line px-3 py-2 outline-none focus:border-primary" name="codigo" [(ngModel)]="form.codigo" required></label>
            <label class="text-sm font-semibold">Nombre<input class="mt-1 w-full rounded-md border border-line px-3 py-2 outline-none focus:border-primary" name="nombre" [(ngModel)]="form.nombre" required></label>
            <label class="text-sm font-semibold">Categoría
              <select class="mt-1 w-full rounded-md border border-line px-3 py-2 outline-none focus:border-primary" name="categoriaId" [(ngModel)]="form.categoriaId">
                @for (cat of categorias(); track cat.id) {
                  <option [ngValue]="cat.id">{{ cat.nombre }}</option>
                }
              </select>
            </label>
            <label class="text-sm font-semibold">Precio<input class="mt-1 w-full rounded-md border border-line px-3 py-2 outline-none focus:border-primary" type="number" name="precio" [(ngModel)]="form.precio" required></label>
            <label class="text-sm font-semibold md:col-span-2">Descripción<textarea class="mt-1 w-full rounded-md border border-line px-3 py-2 outline-none focus:border-primary" name="descripcion" [(ngModel)]="form.descripcion"></textarea></label>
            <label class="text-sm font-semibold">Presentación<input class="mt-1 w-full rounded-md border border-line px-3 py-2 outline-none focus:border-primary" name="presentacion" [(ngModel)]="form.presentacion"></label>
            <label class="text-sm font-semibold">Volumen (ml)<input class="mt-1 w-full rounded-md border border-line px-3 py-2 outline-none focus:border-primary" type="number" name="volumenMl" [(ngModel)]="form.volumenMl"></label>
            <label class="text-sm font-semibold">Porciones<input class="mt-1 w-full rounded-md border border-line px-3 py-2 outline-none focus:border-primary" type="number" name="porciones" [(ngModel)]="form.porciones"></label>
            <label class="text-sm font-semibold">Tiempo (min)<input class="mt-1 w-full rounded-md border border-line px-3 py-2 outline-none focus:border-primary" type="number" name="tiempo" [(ngModel)]="form.tiempoPreparacionMin"></label>
            <label class="text-sm font-semibold">Temperatura<input class="mt-1 w-full rounded-md border border-line px-3 py-2 outline-none focus:border-primary" name="temperatura" [(ngModel)]="form.temperaturaServicio"></label>
            <label class="text-sm font-semibold">Graduación<input class="mt-1 w-full rounded-md border border-line px-3 py-2 outline-none focus:border-primary" name="graduacion" [(ngModel)]="form.graduacionAlcoholica"></label>
            <label class="text-sm font-semibold">Alérgenos<input class="mt-1 w-full rounded-md border border-line px-3 py-2 outline-none focus:border-primary" name="alergenos" [(ngModel)]="form.alergenos"></label>
            <label class="text-sm font-semibold">Contiene alcohol
              <select class="mt-1 w-full rounded-md border border-line px-3 py-2 outline-none focus:border-primary" name="alcohol" [(ngModel)]="form.contieneAlcohol">
                <option [ngValue]="false">No</option>
                <option [ngValue]="true">Sí</option>
              </select>
            </label>
            <label class="text-sm font-semibold md:col-span-2">Ingredientes<textarea class="mt-1 w-full rounded-md border border-line px-3 py-2 outline-none focus:border-primary" name="ingredientes" [(ngModel)]="form.ingredientes"></textarea></label>
            <label class="text-sm font-semibold md:col-span-2">Notas de preparación<textarea class="mt-1 w-full rounded-md border border-line px-3 py-2 outline-none focus:border-primary" name="notas" [(ngModel)]="form.notasPreparacion"></textarea></label>
            <label class="text-sm font-semibold md:col-span-2">Observaciones<textarea class="mt-1 w-full rounded-md border border-line px-3 py-2 outline-none focus:border-primary" name="observaciones" [(ngModel)]="form.observaciones"></textarea></label>
          </div>

          <div class="mt-4">
            <p class="text-sm font-semibold">Imágenes</p>
            @for (imagen of form.imagenes; track $index; let i = $index) {
              <div class="mt-2 grid grid-cols-[64px_1fr_auto_auto] items-center gap-2">
                <img class="h-16 w-16 rounded-lg object-cover" [src]="imagen.ruta" alt="">
                <input class="rounded-md border border-line px-3 py-2 outline-none focus:border-primary" [(ngModel)]="imagen.textoAlt" [name]="'alt' + i" placeholder="Texto alternativo">
                <label class="text-sm"><input type="radio" name="principal" [checked]="imagen.esPrincipal" (change)="marcarPrincipal(i)"> Principal</label>
                <button class="rounded-md bg-error px-3 py-1 text-sm text-white" type="button" (click)="quitarImagen(i)">Quitar</button>
              </div>
            }
            <div class="mt-3 flex flex-wrap gap-2">
              <input class="min-w-60 flex-1 rounded-md border border-line px-3 py-2 outline-none focus:border-primary" [(ngModel)]="nuevaUrl" name="nuevaUrl" placeholder="Ruta o URL de imagen">
              <button class="rounded-md border border-line bg-page px-3 py-2 text-sm" type="button" (click)="agregarUrl()">Agregar URL</button>
              <input type="file" accept="image/*" (change)="agregarArchivo($event)">
            </div>
          </div>

          <p class="mt-3 min-h-5 text-sm text-error">{{ formError() }}</p>
          <div class="mt-3 flex justify-end gap-2">
            <button class="rounded-md border border-line px-4 py-2" type="button" (click)="cerrarFormulario()">Cancelar</button>
            <button class="rounded-md bg-primary px-4 py-2 font-semibold text-white" type="submit">{{ editandoId() ? 'Actualizar' : 'Crear' }}</button>
          </div>
        </form>
      </div>
    }
  `
})
export class AdminPage {
  categorias = signal<Categoria[]>([]);
  productos = signal<Producto[]>([]);
  mostrarInactivos = true;
  error = signal('');
  formularioVisible = signal(false);
  editandoId = signal<number | null>(null);
  formError = signal('');
  nuevaUrl = '';
  form: ProductoRequest = this.vacio();
  private editQueryAplicado = false;

  constructor(
    private readonly catalog: CatalogService,
    private readonly route: ActivatedRoute,
    private readonly router: Router
  ) {
    void this.cargar();
  }

  async cargar(): Promise<void> {
    try {
      const [categorias, productos] = await Promise.all([
        this.catalog.categorias(),
        this.catalog.productos(this.mostrarInactivos)
      ]);
      this.categorias.set(categorias);
      this.productos.set(productos);
      const editId = Number(this.route.snapshot.queryParamMap.get('edit'));
      if (!this.editQueryAplicado && editId) {
        const producto = productos.find((item) => item.id === editId);
        if (producto) this.abrirFormulario(producto);
        this.editQueryAplicado = true;
      }
    } catch {
      this.error.set('No fue posible cargar la administración.');
    }
  }

  abrirFormulario(producto?: Producto): void {
    this.formError.set('');
    this.nuevaUrl = '';
    if (producto) {
      this.editandoId.set(producto.id);
      this.form = {
        categoriaId: producto.categoriaId,
        codigo: producto.codigo,
        nombre: producto.nombre,
        descripcion: producto.descripcion || '',
        precio: producto.precio,
        presentacion: producto.presentacion || '',
        volumenMl: producto.volumenMl,
        ingredientes: producto.ingredientes || '',
        alergenos: producto.alergenos || '',
        contieneAlcohol: producto.contieneAlcohol,
        graduacionAlcoholica: producto.graduacionAlcoholica || '',
        temperaturaServicio: producto.temperaturaServicio || '',
        tiempoPreparacionMin: producto.tiempoPreparacionMin,
        porciones: producto.porciones || 1,
        notasPreparacion: producto.notasPreparacion || '',
        observaciones: producto.observaciones || '',
        activo: producto.activo,
        imagenes: producto.imagenes.map((img) => ({ ...img }))
      };
    } else {
      this.editandoId.set(null);
      this.form = this.vacio();
    }
    this.formularioVisible.set(true);
  }

  cerrarFormulario(): void {
    this.formularioVisible.set(false);
    if (this.route.snapshot.queryParamMap.get('edit')) {
      void this.router.navigate([], { queryParams: { edit: null }, queryParamsHandling: 'merge' });
    }
  }

  agregarUrl(): void {
    const ruta = this.nuevaUrl.trim();
    if (!ruta) return;
    this.form.imagenes = [...this.form.imagenes, this.nuevaImagen(ruta, this.form.nombre)];
    this.nuevaUrl = '';
  }

  agregarArchivo(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      this.form.imagenes = [...this.form.imagenes, this.nuevaImagen(String(reader.result), file.name)];
    };
    reader.readAsDataURL(file);
    input.value = '';
  }

  quitarImagen(index: number): void {
    const imagenes = this.form.imagenes.filter((_, i) => i !== index);
    if (imagenes.length && !imagenes.some((img) => img.esPrincipal)) {
      imagenes[0].esPrincipal = true;
    }
    this.form.imagenes = imagenes;
  }

  marcarPrincipal(index: number): void {
    this.form.imagenes = this.form.imagenes.map((img, i) => ({ ...img, esPrincipal: i === index }));
  }

  async guardar(): Promise<void> {
    this.formError.set('');
    if (!this.form.imagenes.length) {
      this.formError.set('El producto debe tener al menos una imagen.');
      return;
    }
    const payload: ProductoRequest = {
      ...this.form,
      categoriaId: Number(this.form.categoriaId),
      precio: Number(this.form.precio),
      volumenMl: this.form.volumenMl ? Number(this.form.volumenMl) : null,
      tiempoPreparacionMin: this.form.tiempoPreparacionMin ? Number(this.form.tiempoPreparacionMin) : null,
      porciones: Number(this.form.porciones) || 1,
      imagenes: this.form.imagenes.map((img, index) => ({ ...img, orden: index + 1 }))
    };
    try {
      if (this.editandoId()) {
        await this.catalog.actualizar(this.editandoId()!, payload);
      } else {
        await this.catalog.crear(payload);
      }
      this.cerrarFormulario();
      await this.cargar();
    } catch (err: unknown) {
      this.formError.set((err as { error?: { mensaje?: string } })?.error?.mensaje || 'No fue posible guardar el producto.');
    }
  }

  async cambiarEstado(producto: Producto): Promise<void> {
    await this.catalog.cambiarEstado(producto.id, !producto.activo);
    await this.cargar();
  }

  precio(valor: number): string {
    return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(valor);
  }

  private nuevaImagen(ruta: string, textoAlt: string): ImagenProducto {
    return {
      ruta,
      textoAlt,
      esPrincipal: this.form.imagenes.length === 0,
      orden: this.form.imagenes.length + 1,
      activo: true
    };
  }

  private vacio(): ProductoRequest {
    return {
      categoriaId: 1,
      codigo: '',
      nombre: '',
      descripcion: '',
      precio: 0,
      presentacion: '',
      volumenMl: null,
      ingredientes: '',
      alergenos: '',
      contieneAlcohol: false,
      graduacionAlcoholica: '',
      temperaturaServicio: '',
      tiempoPreparacionMin: null,
      porciones: 1,
      notasPreparacion: '',
      observaciones: '',
      activo: true,
      imagenes: []
    };
  }
}
