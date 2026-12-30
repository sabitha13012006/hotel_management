import { useEffect } from 'react';

function SuccessPopup({
  isOpen,
  title = 'Success',
  message,
  buttonLabel = 'OK',
  onClose,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && onClose) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget && onClose) {
          onClose();
        }
      }}
    >
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="success-popup-title"
        aria-describedby="success-popup-message"
      >
        <div className="modal-icon modal-icon-success" aria-hidden="true">
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>

        <h2 id="success-popup-title" className="modal-title">
          {title}
        </h2>
        <p id="success-popup-message" className="modal-message">
          {message}
        </p>

        <div className="modal-actions">
          <button type="button" className="btn btn-primary" onClick={onClose} autoFocus>
            {buttonLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export default SuccessPopup;
