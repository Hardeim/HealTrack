import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Agendamento from './pages/Agendamento';
import Relatorio from './pages/Relatorio';
import Perfil from './pages/Perfil';
import AppShell from './components/AppShell';
import ProtectedRoute from './components/ProtectedRoute';
import ToastHost from './components/ToastHost';

/* Rotas da aplicação. As 4 telas do projeto original (index, agendamento,
   relatorio, perfil) viram rotas; as 3 internas ficam protegidas pelo
   ProtectedRoute e usam o layout AppShell. */
export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AppShell />}>
            <Route path="/agendamento" element={<Agendamento />} />
            <Route path="/relatorio" element={<Relatorio />} />
            <Route path="/perfil" element={<Perfil />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ToastHost />
    </>
  );
}
