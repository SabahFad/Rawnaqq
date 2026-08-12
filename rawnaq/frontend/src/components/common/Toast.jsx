import { useContext } from 'react';
import { ToastContext } from '../../context/ToastContext';

const COLORS = {
  success : '#2e7d32',
  error   : '#c62828',
  info    : '#1565c0',
};

const ICONS = {
  success : '✓',
  error   : '✕',
  info    : 'ℹ',
};

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600&display=swap');

  @keyframes toastFadeIn {
    from { opacity: 0; transform: translateY(16px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  .toast-wrapper {
    position: fixed;
    bottom: 24px;
    left: 24px;
    z-index: 9999;
    display: flex;
    flex-direction: column;
    gap: 10px;
    font-family: 'Cairo', sans-serif;
    direction: rtl;
  }

  .toast-item {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 260px;
    max-width: 360px;
    padding: 12px 16px;
    border-radius: 10px;
    color: #fff;
    font-size: 14px;
    font-weight: 600;
    box-shadow: 0 4px 16px rgba(0,0,0,0.25);
    animation: toastFadeIn 0.25s ease;
  }

  .toast-icon {
    font-size: 16px;
    flex-shrink: 0;
  }

  .toast-message {
    flex: 1;
  }

  .toast-close {
    background: none;
    border: none;
    color: rgba(255,255,255,0.8);
    cursor: pointer;
    font-size: 16px;
    line-height: 1;
    padding: 0;
    flex-shrink: 0;
    transition: color 0.15s;
  }

  .toast-close:hover {
    color: #fff;
  }
`;

const Toast = () => {
  const { toasts, removeToast } = useContext(ToastContext);

  if (!toasts.length) return null;

  return (
    <>
      <style>{styles}</style>
      <div className="toast-wrapper">
        {toasts.map(({ id, message, type }) => (
          <div
            key={id}
            className="toast-item"
            style={{ backgroundColor: COLORS[type] ?? COLORS.info }}
          >
            <span className="toast-icon">{ICONS[type]}</span>
            <span className="toast-message">{message}</span>
            <button className="toast-close" onClick={() => removeToast(id)}>✕</button>
          </div>
        ))}
      </div>
    </>
  );
};

export default Toast;