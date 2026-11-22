import { useApp } from '../context/AppContext';
import { TAB_TITLES, useNav } from '../nav';

/** Etiqueta del enlace "atrás": la pantalla anterior de la pila o la sección actual. */
export function useBack() {
  const nav = useNav();
  const { sessions, exercises } = useApp();
  const prev = nav.stack[nav.stack.length - 2];
  let label: string = TAB_TITLES[nav.tab];
  if (prev?.kind === 'sesion') label = sessions.find(s => s.id === prev.id)?.name ?? 'Sesión';
  if (prev?.kind === 'ejercicio') label = exercises.find(e => e.id === prev.id)?.name ?? 'Ejercicio';
  if (nav.isMobile && !prev) label = TAB_TITLES[nav.tab] === 'Inicio' ? 'Resumen' : TAB_TITLES[nav.tab];
  return { label, back: nav.back };
}
