import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { BookOpen, Lock, Mail, AlertCircle } from 'lucide-react';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            const userData = await login(username, password);
            // Basic role check if needed, but usually login just redirects
            navigate('/');
        } catch (err) {
            console.error("Login failed:", err);
            if (err.response) {
                // Server responded with a status code
                const data = err.response.data;
                // Handle SimpleJWT specific error key 'non_field_errors' or 'detail'
                const errorMessage = data.detail || (data.non_field_errors && data.non_field_errors[0]) || data.error || JSON.stringify(data);
                setError(errorMessage);
            } else if (err.request) {
                // Request made but no response
                setError('Network Error: Cannot reach server. Is the backend running?');
            } else {
                // Something else
                setError('Error: ' + err.message);
            }
            setIsLoading(false);
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#f8fafc', // Light gray background
            fontFamily: "'Inter', sans-serif"
        }}>
            {/* Centered Card */}
            <div style={{
                background: 'white',
                padding: '48px',
                borderRadius: '16px',
                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
                width: '100%',
                maxWidth: '440px'
            }}>
                {/* Header */}
                <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '48px', height: '48px', background: '#e0e7ff', borderRadius: '12px', marginBottom: '16px' }}>
                        <BookOpen size={24} color="#4f46e5" />
                    </div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#1e293b', margin: '0 0 8px 0' }}>Welcome back</h1>
                    <p style={{ color: '#64748b', fontSize: '0.95rem' }}>Sign in to your Learning Tracker account (v3)</p>
                </div>

                {/* Error Message */}
                {error && (
                    <div style={{
                        background: '#fef2f2', border: '1px solid #fee2e2', color: '#ef4444',
                        padding: '12px', borderRadius: '8px', marginBottom: '24px',
                        fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '8px'
                    }}>
                        <AlertCircle size={16} />
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.875rem', fontWeight: '500', color: '#334155' }}>
                            Username / Email
                        </label>
                        <div style={{ position: 'relative' }}>
                            <Mail size={18} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '12px' }} />
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                style={{
                                    width: '100%', padding: '10px 10px 10px 40px',
                                    borderRadius: '8px', border: '1px solid #cbd5e1',
                                    fontSize: '0.95rem', outline: 'none',
                                    transition: 'border-color 0.2s'
                                }}
                                placeholder="Enter your username"
                                required
                            />
                        </div>
                    </div>

                    <div style={{ marginBottom: '24px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.875rem', fontWeight: '500', color: '#334155' }}>
                            Password
                        </label>
                        <div style={{ position: 'relative' }}>
                            <Lock size={18} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '12px' }} />
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                style={{
                                    width: '100%', padding: '10px 10px 10px 40px',
                                    borderRadius: '8px', border: '1px solid #cbd5e1',
                                    fontSize: '0.95rem', outline: 'none',
                                    transition: 'border-color 0.2s'
                                }}
                                placeholder="••••••••"
                                required
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        style={{
                            width: '100%',
                            padding: '12px',
                            background: '#4f46e5', // INDIGO-600
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            fontSize: '1rem',
                            fontWeight: '600',
                            cursor: isLoading ? 'wait' : 'pointer',
                            transition: 'background 0.2s'
                        }}
                    >
                        {isLoading ? 'Signing in...' : 'Sign in'}
                    </button>
                </form>

                <div style={{ textAlign: 'center', marginTop: '32px' }}>
                    <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
                        Don't have an account?{' '}
                        <Link to="/signup" style={{ color: '#4f46e5', fontWeight: '600', textDecoration: 'none' }}>
                            Sign up
                        </Link>
                    </p>
                </div>
            </div>

            {/* Simple footer/copyright if needed */}
            <div style={{ position: 'absolute', bottom: '24px', color: '#94a3b8', fontSize: '0.8rem' }}>
                &copy; 2026 LearningTracker. All rights reserved.
            </div>
        </div>
    );
};

export default Login;
