# Inventario ORM — API + frontend

Proyecto SENA con una **API REST en Flask/SQLAlchemy** para productos, categorías y entradas, y un **frontend en Next.js** que consume esa API con operaciones CRUD.

## Tecnologías

- Backend: Python, Flask, SQLAlchemy, MySQL, Flasgger (Swagger), Flask-CORS.
- Frontend: Next.js 16, React 19, Tailwind CSS 4.
- Pruebas: Postman (colección `postman/`).

## Estructura

```
ORM/
├── backend/     # API Flask (main.py, app/)
├── frontend/    # Next.js (app/, components/, services/, lib/)
├── postman/     # Colección y entorno de pruebas
└── evidencias/  # Capturas del frontend en claro/oscuro
```

## Puesta en marcha

**1. Base de datos**

```sql
CREATE DATABASE db_products CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Ajusta usuario, clave y host en `backend/app/common/config.py`.

**2. Backend**

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requeriments.txt
python main.py
```

Queda en <http://127.0.0.1:5000>. Swagger: <http://127.0.0.1:5000/apidocs>.

**3. Frontend**

```powershell
cd frontend
npm install
npm run dev
```

Abre <http://localhost:3000>. Si el backend está en otra dirección, copia `env.example` a `.env.local` y cambia `NEXT_PUBLIC_API_URL`.

## Cómo usar el frontend

- Cambia entre **Productos**, **Categorías** y **Entradas** con las pestañas.
- **Agregar**, **Editar** y **Eliminar** funcionan para las tres entidades; la eliminación pide confirmación dentro de la app.
- El **buscador** filtra la tabla y las **cabeceras** ordenan las columnas.
- Los errores de validación aparecen bajo cada campo y los avisos abajo a la derecha.
- El botón **sol/luna** cambia entre modo claro y oscuro y recuerda la elección.
- `?tema=oscuro` o `?tema=claro` fuerza el tema (útil para capturas).

Si el backend no responde, la tabla muestra el error con un botón **Reintentar**.

## API

| Entidad | Rutas |
| ------- | ----- |
| Productos | `/products` |
| Categorías | `/categorias` |
| Entradas | `/entradas` |

Cada una soporta `GET`, `GET /id`, `POST`, `PUT /id` y `DELETE /id`. Puedes probarlas desde Swagger o importando la colección de `postman/` con `base_url = http://127.0.0.1:5000`.

## Notas

- Las tablas se crean automáticamente al iniciar el backend.
- No subir `venv`, `node_modules`, `.next` ni archivos `.env*`.
- Las capturas de evidencia están en `evidencias/`.

**Autor:** proyecto realizado como actividad del SENA.
