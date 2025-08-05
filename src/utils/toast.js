import toast from 'react-hot-toast';

// Success notification
export const showSuccess = (message) => {
  toast.success(message, {
    duration: 4000,
    position: 'top-right',
  });
};

// Error notification
export const showError = (message) => {
  toast.error(message, {
    duration: 6000,
    position: 'top-right',
  });
};

// Info notification
export const showInfo = (message) => {
  toast(message, {
    duration: 4000,
    position: 'top-right',
    icon: 'ℹ️',
  });
};

// Loading notification
export const showLoading = (message) => {
  return toast.loading(message, {
    position: 'top-right',
  });
};

// Dismiss notification
export const dismissToast = (toastId) => {
  toast.dismiss(toastId);
};
