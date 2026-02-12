import { createContext, useState, useEffect } from 'react';
import api from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkAuth = async () => {
            const token = localStorage.getItem('access_token');
            if (token) {
                try {
                    const res = await api.get('auth/profile/');
                    setUser({ ...res.data });
                } catch (error) {
                    console.error("Auth check failed", error);
                    localStorage.removeItem('access_token');
                    localStorage.removeItem('refresh_token');
                }
            }
            setLoading(false);
        };
        checkAuth();
    }, []);

    /**
     * Secure login.
     * @param {string} username
     * @param {string} password
     * @param {string} [loginType] - Optional: "Learner" or "Manager" (sent as X-Login-Type header)
     */
    const login = async (username, password, loginType = '') => {
        const headers = {};
        if (loginType) {
            headers['X-Login-Type'] = loginType;
        }

        const response = await api.post('auth/login/', { username, password }, { headers });
        localStorage.setItem('access_token', response.data.access);
        localStorage.setItem('refresh_token', response.data.refresh);

        // Fetch full profile (role comes from DB via profile endpoint)
        const profileRes = await api.get('auth/profile/');
        setUser(profileRes.data);
        return profileRes.data;
    };

    const logout = () => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {loading ? <div style={{ color: 'white', padding: '20px' }}>Loading Authentication... (Check Console)</div> : children}
        </AuthContext.Provider>
    );
};
