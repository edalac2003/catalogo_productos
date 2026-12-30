# Catálogo de productos

Aplicación Angular + Tailwind para visualizar y administrar un catálogo de bebidas. El backend usa JDBC contra MariaDB/MySQL.

## Roles

| Usuario | Contraseña | Permisos |
| --- | --- | --- |
| `admin` | `Admin123*` | Crear, editar, actualizar e inhabilitar productos |
| `consulta` | `Consulta123*` | Solo visualizar el catálogo de productos activos |

## Base de datos

Conexión JDBC:

```
jdbc:mariadb://127.0.0.1:3306/catalogo_productos
```

La configuración está en `backend/src/main/resources/application.properties`.

Si necesitas recrear el esquema:

```bash
mysql -u sunset -p < sql/catalogo_productos.sql
```

## Cómo ejecutarlo

Backend (puerto 8080):

```bash
cd backend
mvn spring-boot:run
```

Frontend (puerto 4200):

```bash
cd frontend
npm start
```

Abre [http://localhost:4200](http://localhost:4200).

## Estructura

```
catalogo-productos/
  backend/     API Spring Boot con JDBC
  frontend/    Angular + Tailwind
  sql/         Script MySQL/MariaDB
  assets/img/  Imágenes de demostración
```
