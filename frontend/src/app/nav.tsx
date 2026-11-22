import { createContext, useContext, useEffect, useState } from 'react';

export type Tab = 'inicio' | 'entrenos' | 'ejercicios' | 'progreso';
export type Screen = { kind: 'sesion'; id: string } | { kind: 'ejercicio'; id: string };
export type ModalKind = 'sesion' | 'ejercicio' | 'anio' | 'ajustes' | 'peso' | null;

export const TAB_TITLES: Record<Tab, string> = {
  inicio: 'Inicio', entrenos: 'Entrenamientos', ejercicios: 'Ejercicios', progreso: 'Progreso',
};

export interface Nav {
  tab: Tab;
  stack: Screen[];
  modal: ModalKind;
  isMobile: boolean;
  goTab: (t: Tab) => void;
  open: (s: Screen) => void;
  back: () => void;
  openModal: (m: ModalKind) => void;
  closeModal: () => void;
  // filtros que se conservan al navegar
  q: string; setQ: (q: string) => void;
  cat: string; setCat: (c: string) => void;
}

export const NavContext = createContext<Nav | undefined>(undefined);
export function useNav() {
  const n = useContext(NavContext);
  if (!n) throw new Error('useNav fuera de NavContext');
  return n;
}

const MQ = '(max-width: 760px)';
export function useIsMobile() {
  const [m, setM] = useState(() => typeof window !== 'undefined' && window.matchMedia(MQ).matches);
  useEffect(() => {
    const mq = window.matchMedia(MQ);
    const on = () => setM(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return m;
}

export function useNavState(): Nav {
  const isMobile = useIsMobile();
  const [tab, setTab] = useState<Tab>('inicio');
  const [stack, setStack] = useState<Screen[]>([]);
  const [modal, setModal] = useState<ModalKind>(null);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('Todos');

  useEffect(() => { window.scrollTo(0, 0); }, [tab, stack]);

  return {
    tab, stack, modal, isMobile, q, setQ, cat, setCat,
    goTab: t => { setTab(t); setStack([]); },
    open: s => {
      if (isMobile) setStack(st => [...st, s]);
      else { setTab(s.kind === 'sesion' ? 'entrenos' : 'ejercicios'); setStack([s]); }
    },
    back: () => setStack(st => st.slice(0, -1)),
    openModal: setModal,
    closeModal: () => setModal(null),
  };
}
