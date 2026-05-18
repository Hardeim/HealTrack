/* =====================================================================
   AppContext — estado global da aplicação.
   Substitui o HT_STORE global do projeto original: o localStorage continua
   sendo a camada de persistência, mas o estado vive no React (useState) para
   que os componentes re-renderizem automaticamente após cada mutação.
   ===================================================================== */
import { createContext, useContext, useState, useCallback } from 'react';
import { seedIfEmpty, loadJSON, saveJSON, KEYS } from '../lib/store';

// Popula o localStorage na primeira execução, antes de qualquer leitura.
seedIfEmpty();

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [user, setUserState] = useState(() => loadJSON(KEYS.USER, null));
  const [appointments, setAppointmentsState] = useState(() => loadJSON(KEYS.APPTS, []));
  const [reputation, setReputationState] = useState(() => loadJSON(KEYS.REP, { score: 5, cancels: 0 }));
  const [exams] = useState(() => loadJSON(KEYS.EXAMS, []));
  const [toasts, setToasts] = useState([]);

  // Persistência: grava no localStorage E atualiza o estado React.
  const persistUser = (u) => { saveJSON(KEYS.USER, u); setUserState(u); };
  const persistAppts = (l) => { saveJSON(KEYS.APPTS, l); setAppointmentsState(l); };
  const persistRep = (r) => { saveJSON(KEYS.REP, r); setReputationState(r); };

  // ---- Ações de usuário ----
  const login = (email) => {
    const u = { ...(user || {}) };
    u.email = email || u.email;
    u.authed = true;
    persistUser(u);
  };

  const logout = () => {
    persistUser({ ...(user || {}), authed: false });
  };

  const register = (data) => {
    const u = { ...(user || {}), ...data, authed: true };
    if (data.name) {
      const parts = data.name.trim().split(/\s+/);
      u.avatarInitials = ((parts[0]?.[0] || '') + (parts[parts.length - 1]?.[0] || '')).toUpperCase();
    }
    persistUser(u);
  };

  // ---- Ações de consultas ----
  const addAppointment = (a) => persistAppts([...appointments, a]);

  const cancelAppointment = (id) => {
    const item = appointments.find((a) => a.id === id);
    if (!item || item.status === 'cancelled') return false;
    persistAppts(appointments.map((a) => (a.id === id ? { ...a, status: 'cancelled' } : a)));
    // Cada cancelamento reduz 5% da nota de reputação.
    const score = Math.max(0, parseFloat((reputation.score * 0.95).toFixed(2)));
    persistRep({ score, cancels: (reputation.cancels || 0) + 1 });
    return true;
  };

  // ---- Toasts ----
  const dismissToast = useCallback((id) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);

  const showToast = useCallback((opts) => {
    const o = typeof opts === 'string' ? { message: opts } : opts || {};
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { ...o, id }]);
    if (o.duration !== 0) {
      setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), o.duration || 4200);
    }
  }, []);

  const value = {
    user, appointments, reputation, exams,
    login, logout, register, addAppointment, cancelAppointment,
    toasts, showToast, dismissToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp deve ser usado dentro de <AppProvider>');
  return ctx;
}
