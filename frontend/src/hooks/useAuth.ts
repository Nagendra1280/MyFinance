import { useState, useEffect, useCallback } from 'react';
import api from '@/utils/api';

interface User {
    id: number;
    name: string;
    email: string;
    upiId?: string;
}

export function useAuth() {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const storedToken = localStorage.getItem('mf_token');
        const storedUser = localStorage.getItem('mf_user');
        if (storedToken && storedUser) {
            setToken(storedToken);
            setUser(JSON.parse(storedUser));
        }
        setLoading(false);
    }, []);

    const login = useCallback(async (email: string, password: string) => {
        const res = await api.post('/login', { email, password });
        const { token: newToken, user: newUser } = res.data;
        localStorage.setItem('mf_token', newToken);
        localStorage.setItem('mf_user', JSON.stringify(newUser));
        setToken(newToken);
        setUser(newUser);
        return newUser;
    }, []);

    const register = useCallback(async (name: string, email: string, password: string) => {
        const res = await api.post('/register', { name, email, password });
        const { token: newToken, user: newUser } = res.data;
        localStorage.setItem('mf_token', newToken);
        localStorage.setItem('mf_user', JSON.stringify(newUser));
        setToken(newToken);
        setUser(newUser);
        return newUser;
    }, []);

    const logout = useCallback(() => {
        localStorage.removeItem('mf_token');
        localStorage.removeItem('mf_user');
        setToken(null);
        setUser(null);
    }, []);

    const isAuthenticated = !!token;

    return { user, token, loading, login, register, logout, isAuthenticated };
}
