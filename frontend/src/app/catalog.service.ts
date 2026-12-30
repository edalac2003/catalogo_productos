import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Categoria, Producto, ProductoRequest } from './models';

@Injectable({ providedIn: 'root' })
export class CatalogService {
  constructor(private readonly http: HttpClient) {}

  categorias(): Promise<Categoria[]> {
    return firstValueFrom(this.http.get<Categoria[]>('/api/categorias'));
  }

  productos(incluirInactivos = false): Promise<Producto[]> {
    return firstValueFrom(
      this.http.get<Producto[]>('/api/productos', { params: { incluirInactivos } })
    );
  }

  producto(id: number): Promise<Producto> {
    return firstValueFrom(this.http.get<Producto>(`/api/productos/${id}`));
  }

  crear(payload: ProductoRequest): Promise<Producto> {
    return firstValueFrom(this.http.post<Producto>('/api/productos', payload));
  }

  actualizar(id: number, payload: ProductoRequest): Promise<Producto> {
    return firstValueFrom(this.http.put<Producto>(`/api/productos/${id}`, payload));
  }

  cambiarEstado(id: number, activo: boolean): Promise<Producto> {
    return firstValueFrom(this.http.patch<Producto>(`/api/productos/${id}/estado`, { activo }));
  }
}
