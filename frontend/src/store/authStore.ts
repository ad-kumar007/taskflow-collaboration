import { create } from 'zustand';
import { authApi } from '../services/api';
import { connectSocket, disconnectSocket } from '../socket';

interface User {
    id: string;
    email: string;
    name: string;
}

interface AuthState {
    user: User | null;
    token: string | null;
    isLoading: boolean;
    error: string | null;
    login: (email: string, password: string) => Promise<void>;
    signup: (email: string, name: string, password: string) => Promise<void>;
    logout: () => void;
    loadUser: () => Promise<void>;
    clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
    user: null,
    token: localStorage.getItem('token'),
    isLoading: false,
    error: null,

    login: async (email, password) => {
        set({ isLoading: true, error: null });
        try {
            const res = await authApi.login({ email, password });
            const { user, token } = res.data.data;
            localStorage.setItem('token', token);
            connectSocket(token);
            set({ user, token, isLoading: false });
        } catch (err: any) {
            set({
                isLoading: false,
                error: err.response?.data?.error || 'Login failed',
            });
            throw err;
        }
    },

    signup: async (email, name, password) => {
        set({ isLoading: true, error: null });
        try {
            const res = await authApi.signup({ email, name, password });
            const { user, token } = res.data.data;
            localStorage.setItem('token', token);
            connectSocket(token);
            set({ user, token, isLoading: false });
        } catch (err: any) {
            set({
                isLoading: false,
                error: err.response?.data?.error || 'Signup failed',
            });
            throw err;
        }
    },

    logout: () => {
        localStorage.removeItem('token');
        disconnectSocket();
        set({ user: null, token: null });
    },

    loadUser: async () => {
        const token = get().token;
        if (!token) return;
        set({ isLoading: true });
        try {
            const res = await authApi.me();
            connectSocket(token);
            set({ user: res.data.data, isLoading: false });
        } catch {
            localStorage.removeItem('token');
            set({ user: null, token: null, isLoading: false });
        }
    },

    clearError: () => set({ error: null }),
}));
