import { useApp } from '../context/AppContext';
import Icon from './Icon';

const TITLES = { success: 'Tudo certo!', error: 'Algo deu errado', warn: 'Atenção', info: 'Aviso' };
const ICON_FOR = { success: 'check-circle', error: 'x-circle', warn: 'alert-circle', info: 'info' };

/* Container de toasts — portado do sistema HT_TOAST (app.js). */
export default function ToastHost() {
  const { toasts, dismissToast } = useApp();
  return (
    <div className="ht-toast-host" aria-live="polite">
      {toasts.map((t) => {
        const variant = t.variant || 'info';
        return (
          <div key={t.id} className={`ht-toast ${variant}`}>
            <span className={`ic ${variant === 'info' ? 'info' : ''}`}>
              <Icon name={ICON_FOR[variant]} size={20} />
            </span>
            <div className="body">
              <div className="title">{t.title || TITLES[variant]}</div>
              {t.message && <div className="msg">{t.message}</div>}
            </div>
            <button
              type="button"
              className="close"
              aria-label="Fechar"
              onClick={() => dismissToast(t.id)}
            >
              <Icon name="x" size={16} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
