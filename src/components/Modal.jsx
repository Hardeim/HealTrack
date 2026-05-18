import Icon from './Icon';

/* Modal controlado por estado React (usa as classes CSS do Bootstrap, sem o JS).
   No projeto original os modais eram abertos via bootstrap.Modal; aqui o
   show/hide é controlado pelo React. */
export default function Modal({ show, onClose, title, children }) {
  if (!show) return null;
  return (
    <>
      <div className="modal-backdrop fade show" onClick={onClose} />
      <div
        className="modal fade show"
        style={{ display: 'block' }}
        tabIndex="-1"
        role="dialog"
      >
        <div className="modal-dialog modal-dialog-centered" role="document">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">{title}</h5>
              <button
                type="button"
                className="btn-close"
                aria-label="Fechar"
                onClick={onClose}
              />
            </div>
            {children}
          </div>
        </div>
      </div>
    </>
  );
}

export { Icon };
