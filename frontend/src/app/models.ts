export interface UsuarioSesion {
  id: number;
  usuario: string;
  nombreCompleto: string;
  rol: 'ADMINISTRADOR' | 'CONSULTA' | string;
}

export interface LoginResponse {
  token: string;
  usuario: UsuarioSesion;
}

export interface Categoria {
  id: number;
  nombre: string;
  descripcion: string;
  orden: number;
  activo: boolean;
}

export interface ImagenProducto {
  id?: number;
  ruta: string;
  textoAlt?: string;
  esPrincipal: boolean;
  orden: number;
  activo?: boolean;
}

export interface Producto {
  id: number;
  categoriaId: number;
  categoriaNombre: string;
  codigo: string;
  nombre: string;
  descripcion: string;
  precio: number;
  presentacion: string;
  volumenMl: number | null;
  ingredientes: string;
  alergenos: string;
  contieneAlcohol: boolean;
  graduacionAlcoholica: string;
  temperaturaServicio: string;
  tiempoPreparacionMin: number | null;
  porciones: number;
  notasPreparacion: string;
  observaciones: string;
  activo: boolean;
  imagenes: ImagenProducto[];
}

export interface ProductoRequest {
  categoriaId: number;
  codigo: string;
  nombre: string;
  descripcion: string;
  precio: number;
  presentacion: string;
  volumenMl: number | null;
  ingredientes: string;
  alergenos: string;
  contieneAlcohol: boolean;
  graduacionAlcoholica: string;
  temperaturaServicio: string;
  tiempoPreparacionMin: number | null;
  porciones: number;
  notasPreparacion: string;
  observaciones: string;
  activo: boolean;
  imagenes: ImagenProducto[];
}
