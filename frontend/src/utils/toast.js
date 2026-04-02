import Swal from 'sweetalert2';

export const toast = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 2200,
  timerProgressBar: true,
  customClass: {
    popup: 'rounded-2xl shadow-xl',
    title: 'text-sm font-semibold',
  },
  didOpen: (toastEl) => {
    toastEl.onmouseenter = Swal.stopTimer;
    toastEl.onmouseleave = Swal.resumeTimer;
  },
});

export const showSuccessToast = (title) => {
  toast.fire({
    icon: 'success',
    title,
  });
};

export const showErrorToast = (title) => {
  toast.fire({
    icon: 'error',
    title,
  });
};

export const showInfoToast = (title) => {
  toast.fire({
    icon: 'info',
    title,
  });
};

export const showWarningToast = (title) => {
  toast.fire({
    icon: 'warning',
    title,
  });
};