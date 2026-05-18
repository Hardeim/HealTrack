import { Navigate, Outlet } from 'react-router-dom';
import { useApp } from '../context/AppContext';

/* Guarda de rota. Substitui a verificação Store.isAuthed() + redirect
   que o mountShell fazia no projeto original: se não autenticado, volta
   para a tela de login. */
export default function ProtectedRoute() {
  const { user } = useApp();
  if (!user || !user.authed) return <Navigate to="/" replace />;
  return <Outlet />;
}
