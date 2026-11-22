# Training App — frontend

Rediseño "Editorial" de la app personal de registro de entrenamiento (React + Vite).
Pantallas: Inicio, Entrenamientos, Detalle de sesión, Ejercicios, Detalle de ejercicio, Progreso,
Calendario anual, Registrar sesión, Nuevo ejercicio, Registrar peso y Ajustes (tema claro/oscuro y color de acento).
Por debajo de 760 px se usa el layout móvil: tab bar inferior, navegación en pila y bottom sheets.

```powershell
npm install
npm run dev        # http://localhost:5173
```

Necesita el backend (`personal-gym-tracker-back`) en marcha. Por defecto usa `http://localhost:8200/api`;
para cambiarlo, crea `frontend/.env.local` con `VITE_API_URL=http://otro-host:puerto/api`.

Código: `src/app/screens` (pantallas), `src/app/modals` (formularios y ventanas), `src/app/components/ui.tsx`
(piezas comunes), `src/app/lib` (API, formato, tema) y `src/styles/app.css` (tokens y estilos).
