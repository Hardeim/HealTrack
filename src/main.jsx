import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import App from './App';

// Bootstrap (apenas o CSS — os modais são controlados pelo React)
import 'bootstrap/dist/css/bootstrap.min.css';
// Folha de estilos do HealTrack (idêntica ao projeto original)
import './styles.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AppProvider>
        <App />
      </AppProvider>
    </BrowserRouter>
  </StrictMode>
);
