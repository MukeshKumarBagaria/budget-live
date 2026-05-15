import React from 'react';
import { toast } from 'sonner';
import { ToastMessage, SharedToaster } from './Toast';

export const showSuccessToast = (title, description) => {
    toast.custom((t) => React.createElement(ToastMessage, { type: "success", title, description, t }));
};

export const showInfoToast = (title, description) => {
    toast.custom((t) => React.createElement(ToastMessage, { type: "info", title, description, t }));
};

export const showWarningToast = (title, description) => {
    toast.custom((t) => React.createElement(ToastMessage, { type: "warning", title, description, t }));
};

export const showErrorToast = (title, description) => {
    toast.custom((t) => React.createElement(ToastMessage, { type: "error", title, description, t }));
};

export { ToastMessage, SharedToaster };
