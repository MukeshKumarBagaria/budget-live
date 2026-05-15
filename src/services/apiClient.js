import axios from 'axios';
import { showSuccessToast, showErrorToast } from '../components/ui/Toast';

export const runtimeConfig = {
    apiBaseUrl: (import.meta.env.VITE_API_BASE_URL || '').trim(),
    defaultBudgetUserId: Number(import.meta.env.VITE_DEFAULT_BUDGET_USER_ID || 98),
};

const apiClient = axios.create({
    baseURL: runtimeConfig.apiBaseUrl || undefined,

});

// --- GLOBAL INTERCEPTOR FOR TOASTS ---
// TODO: Temporarily disabled global toasts. Custom messages are shown in individual screens.
// apiClient.interceptors.response.use(
//     (response) => {
//         // Automatically show a success toast for mutating requests
//         if (['post', 'put', 'delete'].includes(response.config?.method?.toLowerCase())) {
//             const successMessage = response.data?.message || 'Operation completed successfully.';
//             showSuccessToast('Success', successMessage);
//         }
//         return response;
//     },
//     (error) => {
//         // Automatically show an error toast for failing mutating requests
//         if (error.config && ['post', 'put', 'delete'].includes(error.config.method?.toLowerCase())) {
//             const errorMessage = error.response?.data?.message || error.message || 'An error occurred processing your request.';
//             showErrorToast('Error', errorMessage);
//         }
//         // If it's a 500 or similar global error on a GET request, you could optionally toast here too.
//         return Promise.reject(error);
//     }
// );

export default apiClient;
