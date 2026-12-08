# Training App — frontend (personal-gym-tracker-front)

App personal de registro de entrenamiento. Este repo es el frontend (React 18 + Vite, en `frontend/`).
La API y el empaquetado como `.exe` viven en `../personal-gym-tracker-back` (ver su `CLAUDE.md`).
Todo el producto está en **español**.

## Estado (diciembre 2026)

Rama de trabajo: `feat/rediseno-forja` (sin subir al remoto, sin PR). Commits sobre `main`:
1. `e4981cbc` Rediseño completo (escritorio + móvil) a partir del handoff de Claude Design
   «Rediseño app gimnasio minimalista» (nombre provisional «Forja»).
2. `f1a5bcae` Renombrado de la app a **Training App**.

El trabajo previo sin commitear (los antiguos `Add*Dialog`, cambios en las pantallas viejas) quedó
guardado en `git stash` como «WIP previo al rediseño Forja (respaldo)».

Ojo: `frontend/node_modules` está versionado en git (herencia del proyecto original); no añadir sus
cambios a los commits. `frontend/dist/` está en `.gitignore`.

## Ejecutar

```powershell
cd frontend; npm run dev      # http://localhost:5173
```

Necesita el backend en `http://localhost:8200/api` (`VITE_API_URL` lo cambia; el build del exe usa `/api`).
No hay `tsc` en el proyecto: `npx vite build` es la comprobación de que compila.

## Estructura (`frontend/src`)

- `app/App.tsx` — layout: sidebar + topbar (escritorio), tab bar (móvil), pantalla actual, modales y toast.
- `app/nav.tsx` — navegación por estado (sin router): `tab` + `stack` de pantallas de detalle, `modal`,
  filtros persistentes (`q`, `cat`) y `useIsMobile` (≤ 760 px). En escritorio abrir un detalle cambia
  a su sección; en móvil se apila.
- `app/context/AppContext.tsx` — carga en paralelo perfil, resumen, volumen semanal, sesiones,
  ejercicios y récords; tras cada mutación recarga todo y sube `version` (las vistas con datos
  propios, como el detalle de ejercicio o el calendario, dependen de ella). Tema y acento: se aplican
  al instante, se guardan en `localStorage` (`training-app.prefs`) y en el perfil del backend
  (que manda al arrancar).
- `app/lib/api.ts` (cliente axios + tipos), `lib/format.ts` (formato es-ES: miles «.», decimales «,»,
  fechas, `vol()` redondea volúmenes), `lib/theme.ts` (temas y 9 acentos).
- `app/screens/` — Inicio, Entrenos, SesionDetalle, Ejercicios, EjercicioDetalle (gráfico de línea
  SVG propio), Progreso (heatmap de 16 semanas, récords).
- `app/modals/` — RegistrarSesion (incluye constructor de ejercicios y series, que el diseño no tenía),
  NuevoEjercicio, RegistrarPeso, Ajustes (acento, tema, nombre, altura, objetivo semanal),
  CalendarioAnual (horizontal en escritorio, vertical en móvil).
- `app/components/ui.tsx` (Kpi, Block, Modal/bottom sheet con Esc y trampa de foco, Segmented…),
  `components/heat.ts` (semanas y niveles del heatmap).
- `styles/app.css` — todos los estilos y tokens. Los componentes shadcn de `components/ui/` y las
  dependencias de recharts/MUI son restos del proyecto original y no se usan.

## Dirección visual (no romper)

Sin tarjetas ni sombras: bloques separados por una línea fina superior; radio 0 en todo; un único
color de acento (`--color-accent`, `--on-accent`) para lo importante y el resto en grises derivados de
`--color-text` (`--t50`, `--t60`…). Títulos en Barlow Condensed 600, texto en Barlow, todos los números
y fechas en IBM Plex Mono (Google Fonts). Iconos lucide-react con `strokeWidth 1.5`.

## Pendiente / ideas

- Editar sesiones (la API ya admite `PUT /sessions/<id>`).
- «Cerrar sesión» del diseño omitido: no hay autenticación.
- Limpiar dependencias y componentes sin uso (shadcn, MUI, recharts).
- Fuentes locales para uso sin conexión en el exe.
