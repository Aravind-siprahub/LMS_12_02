import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { User, Mail, Lock, BookOpen, AlertCircle, ChevronDown } from 'lucide-react';

const Signup = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        full_name: '',
        username: '',
        email: '',
        password: '',
        role: 'learner'
    });
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: null });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (formData.role === 'admin') return;

        setLoading(true);
        try {
            await api.post('auth/register/', formData); // Sending full_name too
            // Could add toast here
            navigate('/login');
        } catch (error) {
            setErrors({ form: error.response?.data?.error || "Registration failed" });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#f8fafc',
            fontFamily: "'Inter', sans-serif"
        }}>
            <div style={{
                background: 'white',
                padding: '48px',
                borderRadius: '16px',
                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
                width: '100%',
                maxWidth: '480px'
            }}>
                <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '48px', height: '48px', background: '#e0e7ff', borderRadius: '12px', marginBottom: '16px' }}>
                        <BookOpen size={24} color="#4f46e5" />
                    </div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#1e293b', margin: '0 0 8px 0' }}>Create an account</h1>
                    <p style={{ color: '#64748b', fontSize: '0.95rem' }}>Join LearningTracker today</p>
                </div>

                {errors.form && (
                    <div style={{
                        background: '#fef2f2', border: '1px solid #fee2e2', color: '#ef4444',
                        padding: '12px', borderRadius: '8px', marginBottom: '24px',
                        fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '8px'
                    }}>
                        <AlertCircle size={16} />
                        {errors.form}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    {/* Full Name */}
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.875rem', fontWeight: '500', color: '#334155' }}>
                            Full Name
                        </label>
                        <div style={{ position: 'relative' }}>
                            <User size={18} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '12px' }} />
                            <input
                                type="text"
                                name="full_name"
                                value={formData.full_name}
                                onChange={handleChange}
                                placeholder="John Doe"
                                style={{
                                    width: '100%', padding: '10px 10px 10px 40px',
                                    borderRadius: '8px', border: '1px solid #cbd5e1',
                                    fontSize: '0.95rem', outline: 'none'
                                }}
                                required
                            />
                        </div>
                    </div>

                    {/* Email */}
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.875rem', fontWeight: '500', color: '#334155' }}>
                            Email Address
                        </label>
                        <div style={{ position: 'relative' }}>
                            <Mail size={18} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '12px' }} />
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="john@example.com"
                                style={{
                                    width: '100%', padding: '10px 10px 10px 40px',
                                    borderRadius: '8px', border: '1px solid #cbd5e1',
                                    fontSize: '0.95rem', outline: 'none'
                                }}
                                required
                            />
                        </div>
                    </div>

                    {/* Username */}
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.875rem', fontWeight: '500', color: '#334155' }}>
                            Username
                        </label>
                        <div style={{ position: 'relative' }}>
                            <User size={18} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '12px' }} />
                            <input
                                type="text"
                                name="username"
                                value={formData.username}
                                onChange={handleChange}
                                placeholder="johndoe"
                                style={{
                                    width: '100%', padding: '10px 10px 10px 40px',
                                    borderRadius: '8px', border: '1px solid #cbd5e1',
                                    fontSize: '0.95rem', outline: 'none'
                                }}
                                required
                            />
                        </div>
                    </div>

                    {/* Role Dropdown */}
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.875rem', fontWeight: '500', color: '#334155' }}>
                            Role
                        </label>
                        <div style={{ position: 'relative' }}>
                            <select
                                name="role"
                                value={formData.role}
                                onChange={handleChange}
                                style={{
                                    width: '100%', padding: '10px 16px',
                                    borderRadius: '8px', border: '1px solid #cbd5e1',
                                    fontSize: '0.95rem', outline: 'none', appearance: 'none', background: 'white',
                                    cursor: 'pointer'
                                }}
                            >
                                <option value="learner">Learner</option>
                                <option value="admin">Admin</option>
                            </select>
                            <ChevronDown size={18} color="#94a3b8" style={{ position: 'absolute', right: '12px', top: '12px', pointerEvents: 'none' }} />
                        </div>
                        {formData.role === 'admin' && (
                            <div style={{ marginTop: '8px', fontSize: '0.85rem', color: '#991b1b', background: '#fee2e2', padding: '8px', borderRadius: '6px' }}>
                                Admin accounts are created by system administrators only.
                            </div>
                        )}
                    </div>

                    {/* Password */}
                    <div style={{ marginBottom: '32px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.875rem', fontWeight: '500', color: '#334155' }}>
                            Password
                        </label>
                        <div style={{ position: 'relative' }}>
                            <Lock size={18} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '12px' }} />
                            <input
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="At least 8 characters"
                                style={{
                                    width: '100%', padding: '10px 10px 10px 40px',
                                    borderRadius: '8px', border: '1px solid #cbd5e1',
                                    fontSize: '0.95rem', outline: 'none'
                                }}
                                required
                                minLength={8}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading || formData.role === 'admin'}
                        style={{
                            width: '100%',
                            padding: '12px',
                            background: formData.role === 'admin' ? '#cbd5e1' : '#4f46e5',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            fontSize: '1rem',
                            fontWeight: '600',
                            cursor: formData.role === 'admin' ? 'not-allowed' : 'pointer',
                        }}
                    >
                        {loading ? 'Creating...' : 'Create account'}
                    </button>
                </form>

                <div style={{ textAlign: 'center', marginTop: '32px' }}>
                    <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
                        Already have an account?{' '}
                        <Link to="/login" style={{ color: '#4f46e5', fontWeight: '600', textDecoration: 'none' }}>
                            Sign in
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Signup;
