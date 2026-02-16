import axios from 'axios';
import { API_BASE_URL } from '../lib/constants';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Handle 401 errors globally
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// ============ AUTH ============
export const authApi = {
    signup: (data: { email: string; name: string; password: string }) =>
        api.post('/auth/signup', data),
    login: (data: { email: string; password: string }) =>
        api.post('/auth/login', data),
    me: () => api.get('/auth/me'),
};

// ============ BOARDS ============
export const boardApi = {
    getAll: () => api.get('/boards'),
    getById: (id: string) => api.get(`/boards/${id}`),
    create: (data: { title: string; description?: string }) =>
        api.post('/boards', data),
    update: (id: string, data: { title?: string; description?: string }) =>
        api.put(`/boards/${id}`, data),
    delete: (id: string) => api.delete(`/boards/${id}`),
    addMember: (id: string, email: string) =>
        api.post(`/boards/${id}/members`, { email }),
    removeMember: (boardId: string, memberId: string) =>
        api.delete(`/boards/${boardId}/members/${memberId}`),
};

// ============ LISTS ============
export const listApi = {
    getByBoard: (boardId: string) => api.get(`/boards/${boardId}/lists`),
    create: (boardId: string, data: { title: string }) =>
        api.post(`/boards/${boardId}/lists`, data),
    update: (id: string, data: { title?: string; position?: number }) =>
        api.put(`/lists/${id}`, data),
    delete: (id: string) => api.delete(`/lists/${id}`),
};

// ============ TASKS ============
export const taskApi = {
    getByBoard: (boardId: string, params?: Record<string, string | number>) =>
        api.get(`/boards/${boardId}/tasks`, { params }),
    getById: (id: string) => api.get(`/tasks/${id}`),
    create: (boardId: string, data: { title: string; description?: string; listId: string }) =>
        api.post(`/boards/${boardId}/tasks`, data),
    update: (id: string, data: { title?: string; description?: string; status?: string }) =>
        api.put(`/tasks/${id}`, data),
    delete: (id: string) => api.delete(`/tasks/${id}`),
    move: (id: string, data: { listId: string; position: number }) =>
        api.put(`/tasks/${id}/move`, data),
    assign: (id: string, userId: string) =>
        api.post(`/tasks/${id}/assignees`, { userId }),
    unassign: (id: string, userId: string) =>
        api.delete(`/tasks/${id}/assignees/${userId}`),
};

// ============ ACTIVITY ============
export const activityApi = {
    getByBoard: (boardId: string, params?: { page?: number; limit?: number }) =>
        api.get(`/boards/${boardId}/activity`, { params }),
};

export default api;
