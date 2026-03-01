import axios from 'axios';

const API_URL = 'http://127.0.0.1:8000';

export const apiService = {
    uploadFile: async (file) => {
        const formData = new FormData();
        formData.append('file', file);
        const response = await axios.post(`${API_URL}/upload`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    analyzeData: async (filename) => {
        const response = await axios.get(`${API_URL}/analyze`, {
            params: { filename }
        });
        return response.data;
    },

    cleanData: async (filename) => {
        const response = await axios.get(`${API_URL}/clean`, {
            params: { filename }
        });
        return response.data;
    }
};
