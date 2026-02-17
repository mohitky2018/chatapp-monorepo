import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL;

const api = axios.create({
    baseURL: `${API_URL}/api`,
    headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
    },
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('ACCESS_TOKEN');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

let isRefreshing = false;
let refreshSubscribers = [];

function onRefreshed(token) {
    refreshSubscribers.forEach((cb) => cb(token));
    refreshSubscribers = [];
}

api.interceptors.response.use(
    (res) => res,
    async (error) => {
        const original = error.config;
        if (error.response?.status === 401 && !original._retry) {
            if (isRefreshing) {
                return new Promise((resolve) => {
                    refreshSubscribers.push((token) => {
                        original.headers.Authorization = `Bearer ${token}`;
                        resolve(api(original));
                    });
                });
            }

            original._retry = true;
            isRefreshing = true;

            try {
                const refreshToken = localStorage.getItem('REFRESH_TOKEN');
                const { data } = await axios.post(`${API_URL}/api/refresh-token`, {
                    refresh_token: refreshToken,
                });

                localStorage.setItem('ACCESS_TOKEN', data.access_token);
                localStorage.setItem('REFRESH_TOKEN', data.refresh_token);
                api.defaults.headers.common.Authorization = `Bearer ${data.access_token}`;
                original.headers.Authorization = `Bearer ${data.access_token}`;

                onRefreshed(data.access_token);
                return api(original);
            } catch (err) {
                refreshSubscribers = [];
                localStorage.removeItem('ACCESS_TOKEN');
                localStorage.removeItem('REFRESH_TOKEN');
                window.location.href = '/login';
                return Promise.reject(err);
            } finally {
                isRefreshing = false;
            }
        }
        return Promise.reject(error);
    }
);

export default api;
