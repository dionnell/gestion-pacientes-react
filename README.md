# Pacientes Web

Frontend de la app de gestión de pacientes y citas para kinesiólogos y psicólogos.
**React + TypeScript + Vite + Tailwind CSS + shadcn/ui**, desplegado en Vercel. Consume la API `pacientes-api`.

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
├── app/                  # composición: providers, router, layout, componente raíz
├── components/
│   ├── ui/               # componentes de shadcn/ui (button, card, form, select, table…)
│   └── …                 # componentes compartidos (brand, auth-shell)
├── core/                 # infraestructura transversal
│   ├── config/           #   variables de entorno validadas
│   └── http/             #   cliente HTTP y ApiError
├── features/
│   ├── auth/             # login, registro, sesión y rutas protegidas (Fase 1)
│   ├── users/            # equipo de la organización (solo ADMIN)
│   ├── patients/         # pacientes, consentimiento y auditoría (Fase 2)
│   ├── agenda/           # calendario, citas, sesiones recurrentes y horarios (Fase 3)
│   ├── clinical/         # ficha de sesión, notas privadas y objetivos (Fase 4)
│   └── health/           # feature de ejemplo
│       ├── api/          #   llamadas a la API
│       ├── hooks/        #   hooks de React Query
│       ├── components/   #   componentes de la feature
│       ├── model/        #   tipos
│       └── index.ts      #   API pública del módulo
├── lib/utils.ts          # cn(): une clases de Tailwind
├── pages/                # una página por ruta; solo componen features
│   (login, registro, inicio, equipo, pacientes, agenda)
└── styles/
```

Reglas del proyecto:

1. **Las páginas no tienen lógica**: componen features.
2. **Las llamadas a la API viven en `features/<x>/api`** y se consumen mediante hooks (React Query), no directo desde los componentes.
3. **Una feature no importa de otra feature** más que por su `index.ts`.
4. Imports con alias `@/` (apunta a `src/`).
5. Los componentes son pequeños y de una sola responsabilidad.

Features que vienen según el plan:, `appointments` (Fase 3), `sessions` y `goals` (Fase 4), `indications` (Fase 6).

### Interfaz: Tailwind + shadcn/ui

- **Tailwind CSS v4** (plugin de Vite, sin `tailwind.config`). El tema (colores de la marca, modo claro y oscuro) está en `src/styles/global.css` como variables CSS: cambiando `--primary` y compañía cambia toda la app.
- **shadcn/ui**: los componentes viven en `src/components/ui` como código propio (se pueden editar). Para agregar más:

  ```bash
  npx shadcn@latest add dialog dropdown-menu tabs
  ```

  `components.json` ya está configurado (estilo new-york, alias `@/`).
- **Modo oscuro** automático según el sistema (clase `dark`, aplicada en `index.html` antes de pintar).
- **Formularios:** `react-hook-form` + `zod` con los componentes `Form` de shadcn. Los esquemas viven en `features/<x>/model/*.schemas.ts` y replican las reglas de la API.
- **Notificaciones:** `sonner` (`toast.success(...)`). **Íconos:** `lucide-react`.
- Regla: los estilos se escriben con clases de Tailwind y `cn()`; no se agrega CSS suelto.

### Sesión (Fase 1)

- El **access token vive solo en memoria** y el **refresh token en una cookie httpOnly** que gestiona la API. Al recargar la página, la app recupera la sesión llamando a `/auth/refresh`.
- Si una petición responde 401, el cliente HTTP renueva la sesión una vez y reintenta (`core/http`).
- Rutas: `/login`, `/register`, `/forgot-password`, `/reset-password`, `/` (privada), `/agenda`, `/agenda/settings`, `/appointments/:id/session`, `/patients`, `/patients/new`, `/patients/:id`, `/patients/:id/edit` y `/users` (solo administradores). El control por rol en el front es solo de comodidad: la API vuelve a validar los permisos.

### Ficha clínica (Fase 4)

Solo para profesionales de la salud (usuarios con profesión); la secretaría y un administrador que no atiende pacientes no ven nada de esto (la API también lo bloquea).

- **Ficha de la sesión** (`/appointments/:id/session`, desde el detalle de una cita, el inicio o la línea de tiempo): campos propios de la profesión (la plantilla viene del servidor, así que kinesiología y psicología ven campos distintos), evolución, avance de cada objetivo y **nota privada**, que solo ve su autor (se indica en pantalla y el servidor nunca la envía a otros). Al guardar, la cita se marca como realizada.
- **Ficha del paciente:** nueva sección "Ficha clínica" con los **objetivos terapéuticos** (crear, editar, cambiar de estado, barra de avance) y la **línea de tiempo** con las sesiones y los hitos de los objetivos.
- Si no eres el profesional de la cita, la sesión se abre en solo lectura.

### Agenda (Fase 3)

- **Calendario por día o semana** (`/agenda`). Fecha, vista y profesional viven en la URL. Un clic en un espacio vacío abre "Nueva cita" con esa fecha y hora; el horario fuera de atención se ve sombreado.
- **Inicio con las citas de hoy:** lista las citas del día (hora de Chile) con su estado y acciones rápidas (Confirmar, Realizada, No asistió, o "Sí asistió" para corregir una inasistencia). Se actualiza sola cada minuto. Un profesional ve solo las suyas; administración y secretaría, las de todos.
- **Cierre automático:** al terminar el día, las citas que sigan "Agendadas" pasan a "No asistió" (lo hace el backend; el inicio y la agenda lo reflejan).
- **No se puede agendar en el pasado:** ni antes ni justo a la hora actual. Al hacer clic en una hora que ya pasó (sombreada) se avisa, "Nueva cita" propone el próximo cuarto de hora y el formulario valida la fecha y hora.
- **Nueva cita:** busca al paciente, elige profesional, fecha, hora y duración (se propone la del profesional, mínimo 45 min). Con "Repetir" se configuran sesiones recurrentes (cada 1 a 4 semanas, días de la semana y cantidad de sesiones) y se ve un resumen antes de agendar. Si alguna sesión choca, se listan los conflictos y se puede "Agendar solo las disponibles".
- **Detalle de la cita:** confirmar, marcar realizada o no asistió (cuando ya comenzó), reprogramar, cancelar solo esa o esa y las siguientes de la serie.
- **Bloquear horario:** vacaciones, reuniones, feriados o cierres (de un profesional o de toda la consulta).
- **Horario y duración** (`/agenda/settings`): cada profesional define cuánto dura su cita y cuándo atiende (por defecto, lunes a viernes de 10:00 a 18:00).
- **Horas:** el servidor guarda UTC; aquí se muestran siempre en hora de Chile con `Intl` (`lib/clinic-time.ts`), sin importar la zona del computador. Las fechas de calendario (`YYYY-MM-DD`) se manejan como texto.

### Recuperación de contraseña

`/forgot-password` pide el correo (el mensaje es el mismo exista o no la cuenta) y `/reset-password` lee el token del fragmento `#token=` del enlace, lo quita de la barra de direcciones y pide la contraseña nueva dos veces.

### Pacientes (Fase 2)

- La lista guarda la búsqueda, el filtro y la página en la URL (`/patients?q=camila&status=ARCHIVED&page=2`).
- La ficha muestra los datos, el estado de cada consentimiento (Vigente, Desactualizado, Pendiente) con su historial, y, solo para administradores, el historial de accesos.
- Archivar y restaurar solo están disponibles para administradores y profesionales; la API vuelve a validar los permisos.

### Tipos compartidos con la API

Al ser repositorios separados, la recomendación es generar los tipos desde la documentación OpenAPI de la API (`http://localhost:3000/docs-json` si activas Swagger JSON) con `openapi-typescript`, en lugar de copiarlos a mano.

## Despliegue en Vercel

1. Importa este repositorio (Vercel detecta Vite).
2. Variable de entorno: `VITE_API_URL` = URL pública de Railway + `/api`.
3. `vercel.json` ya incluye el rewrite para que las rutas de la SPA funcionen al recargar.
4. En Railway, `FRONTEND_URL` debe ser el dominio de Vercel (CORS).
