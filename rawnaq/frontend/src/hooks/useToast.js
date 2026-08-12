import { useContext } from 'react';
import { ToastContext } from '../context/ToastContext';

const useToast = () => {
  const { showToast } = useContext(ToastContext);

  return {
    showToast,
    showSuccess : (message) => showToast(message, 'success'),
    showError   : (message) => showToast(message, 'error'),
    showInfo    : (message) => showToast(message, 'info'),
  };
};

export default useToast;