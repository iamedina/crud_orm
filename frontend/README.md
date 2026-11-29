# Frontend del inventario

Next.js + React + Tailwind. Consume la API Flask del proyecto (`../backend`).

## Arrancar

```powershell
npm install
npm run dev
```

Abre <http://localhost:3000> con el backend encendido en `http://127.0.0.1:5000`.

## Configuración

Copia `env.example` a `.env.local` si la API está en otra URL:

```
NEXT_PUBLIC_API_URL=http://127.0.0.1:5000
```

## Estructura

- `app/` → página principal, layout y estilos globales (Tailwind + tema).
- `components/` → CRUD, tabla, modal y campos de formulario.
- `services/` → configuración de la API, peticiones, validaciones y entidades.
- `lib/estilos.js` → clases de Tailwind compartidas.

## Comandos

- `npm run dev` → servidor de desarrollo.
- `npm run build` → compilación de producción.
- `npm start` → servir la compilación.

Para más detalle, mira el README de la raíz del proyecto.
