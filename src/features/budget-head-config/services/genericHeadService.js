import apiClient from '../../../services/apiClient.js';
import { unwrapApiData } from './serviceUtils.js';

/**
 * Creates a generic service for budget heads.
 * @param {string} baseRoute - The API base route (e.g., '/valueset', '/bookNo')
 * @param {object} defaultParams - Default query parameters to append to requests (e.g., { headName: 'Major Head' })
 */
export const createHeadService = (baseRoute, defaultParams = {}) => ({
    async fetchList({ userId, ...params }) {
        const response = await apiClient.get(`${baseRoute}/fetch`, {
            params: { userId, ...defaultParams, ...params },
        });

        return unwrapApiData(response);
    },

    async fetchById(id) {
        const response = await apiClient.get(`${baseRoute}/${id}`);
        return unwrapApiData(response);
    },

    async submitAction({ userId, payload, files = [], ...params }) {
        // 1. Create a FormData instance
        const formData = new FormData();
        console.log(files)
        // 2. Append the JSON payload as a string to the "data" parameter
        formData.append('data', JSON.stringify(payload));

        // 3. Append each raw file to the "files" parameter
        if (files && files.length > 0) {
            files.forEach((file) => {
                formData.append('files', file);
            });
        }

        // 4. Send the FormData. Axios automatically sets 'multipart/form-data'
        const response = await apiClient.post(`${baseRoute}/action`, formData, {
            params: { userId, ...defaultParams, ...params },
        });

        return unwrapApiData(response) ?? response?.data;
    },
});
