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
        setLoading(true);
        try {
            await api.post('auth/register/', formData);
            navigate('/login');
        } catch (error) {
            setErrors({ form: error.response?.data?.error || "Registration failed" });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 to-blue-50 font-inter p-4">
            <div className="bg-white p-8 md:p-12 rounded-2xl shadow-xl w-full max-w-lg border border-white/50 backdrop-blur-sm my-8 animate-fade-in">
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-12 h-12 bg-indigo-100 rounded-xl mb-4 text-indigo-600 shadow-sm">
                        <BookOpen size={24} />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">Create an account</h1>
                    <p className="text-gray-500 text-sm">Join LearningTracker today</p>
                </div>

                {errors.form && (
                    <div className="bg-red-50 border border-red-100 text-red-600 p-3 rounded-lg mb-6 flex items-center gap-2 text-sm animate-fade-in">
                        <AlertCircle size={16} className="shrink-0" />
                        <span>{errors.form}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Full Name */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">
                            Full Name
                        </label>
                        <div className="relative group">
                            <User size={18} className="absolute left-3 top-3.5 text-gray-400 group-focus-within:text-indigo-500 transition-colors" />
                            <input
                                type="text"
                                name="full_name"
                                value={formData.full_name}
                                onChange={handleChange}
                                placeholder="John Doe"
                                className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all bg-gray-50 focus:bg-white"
                                required
                            />
                        </div>
                    </div>

                    {/* Email */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">
                            Email Address
                        </label>
                        <div className="relative group">
                            <Mail size={18} className="absolute left-3 top-3.5 text-gray-400 group-focus-within:text-indigo-500 transition-colors" />
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="john@example.com"
                                className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all bg-gray-50 focus:bg-white"
                                required
                            />
                        </div>
                    </div>

                    {/* Username */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">
                            Username
                        </label>
                        <div className="relative group">
                            <User size={18} className="absolute left-3 top-3.5 text-gray-400 group-focus-within:text-indigo-500 transition-colors" />
                            <input
                                type="text"
                                name="username"
                                value={formData.username}
                                onChange={handleChange}
                                placeholder="johndoe"
                                className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all bg-gray-50 focus:bg-white"
                                required
                            />
                        </div>
                    </div>

                    {/* Role Dropdown */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">
                            Role
                        </label>
                        <div className="relative group">
                            <select
                                name="role"
                                value={formData.role}
                                onChange={handleChange}
                                className="w-full pl-4 pr-10 py-3 rounded-lg border border-gray-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all bg-gray-50 focus:bg-white appearance-none cursor-pointer"
                            >
                                <option value="learner">Learner</option>
                                <option value="manager">Manager</option>
                            </select>
                            <ChevronDown size={18} className="absolute right-3 top-3.5 text-gray-400 pointer-events-none" />
                        </div>
                    </div>

                    {/* Password */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">
                            Password
                        </label>
                        <div className="relative group">
                            <Lock size={18} className="absolute left-3 top-3.5 text-gray-400 group-focus-within:text-indigo-500 transition-colors" />
                            <input
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="At least 8 characters"
                                className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all bg-gray-50 focus:bg-white"
                                required
                                minLength={8}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className={`w-full py-3 px-4 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 ${loading
                            ? 'opacity-50 cursor-not-allowed bg-slate-400 hover:bg-slate-400 shadow-none'
                            : 'hover:bg-indigo-700'
                            }`}
                    >
                        {loading ? (
                            <>
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                <span>Creating...</span>
                            </>
                        ) : 'Create account'}
                    </button>
                </form>

                <div className="text-center mt-8">
                    <p className="text-gray-500 text-sm">
                        Already have an account?{' '}
                        <Link to="/login" className="text-indigo-600 font-semibold hover:text-indigo-700 transition-colors">
                            Sign in
                        </Link>
                    </p>
                </div>
            </div>
            {/* Simple footer */}
            <div className="absolute bottom-6 text-gray-400 text-xs text-center w-full pointer-events-none">
                &copy; {new Date().getFullYear()} LearningTracker. All rights reserved.
            </div>
        </div>
    );
};

export default Signup;
