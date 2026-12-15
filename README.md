# Pacientes Web

Frontend de la app de gestión de pacientes y citas para kinesiólogos y psicólogos.
**React + TypeScript + Vite**, desplegado en Vercel. Consume la API `pacientes-api`.

## Puesta en marcha

```bash
npm install
cp .env.example .env     # VITE_API_URL=http://localhost:3000/api
npm run dev              # http://localhost:5173
```

Con la API corriendo, la página de inicio muestra **"API conectada"** (es el "hola mundo" de la Fase 0).

> Funciona igual con pnpm.

## Scripts

| Script | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Revisa tipos y genera `dist/` |
| `npm run lint` | Lint con oxlint |
| `npm run preview` | Sirve el build localmente |

## Arquitectura

Organización **por funcionalidad (feature-based)**: cada feature es un módulo autocontenido y solo expone lo necesario desde su `index.ts`.

```
src/
├── main.tsx
├── app/                  # composición: providers, router, componente raíz
├── core/                 # infraestructura transversal
│   ├── config/           #   variables de entorno validadas
│   └── http/             #   cliente HTTP y ApiError
├── features/
│   └── health/           # feature de ejemplo
│       ├── api/          #   llamadas a la API
│       ├── hooks/        #   hooks de React Query
│       ├── components/   #   componentes de la feature
│       ├── model/        #   tipos
│       └── index.ts      #   API pública del módulo
├── pages/                # una página por ruta; solo componen features
└── styles/
```

Reglas del proyecto:

1. **Las páginas no tienen lógica**: componen features.
2. **Las llamadas a la API viven en `features/<x>/api`** y se consumen mediante hooks (React Query), no directo desde los componentes.
3. **Una feature no importa de otra feature** más que por su `index.ts`.
4. Imports con alias `@/` (apunta a `src/`).
5. Los componentes son pequeños y de una sola responsabilidad.

Features que vienen según el plan: `auth` (Fase 1), `patients` (Fase 2), `appointments` (Fase 3), `sessions` y `goals` (Fase 4), `indications` (Fase 6).

### Tipos compartidos con la API

Al ser repositorios separados, la recomendación es generar los tipos desde la documentación OpenAPI de la API (`http://localhost:3000/docs-json` si activas Swagger JSON) con `openapi-typescript`, en lugar de copiarlos a mano.

## Despliegue en Vercel

1. Importa este repositorio (Vercel detecta Vite).
2. Variable de entorno: `VITE_API_URL` = URL pública de Railway + `/api`.
3. `vercel.json` ya incluye el rewrite para que las rutas de la SPA funcionen al recargar.
4. En Railway, `FRONTEND_URL` debe ser el dominio de Vercel (CORS).
