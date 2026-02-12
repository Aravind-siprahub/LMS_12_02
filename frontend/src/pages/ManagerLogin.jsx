import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, Lock, Mail, AlertCircle } from 'lucide-react';

const ManagerLogin = () => {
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
            // X-Login-Type: Manager — backend will reject non-managers
            const userData = await login(username, password, 'Manager');

            // Only managers reach here — redirect to manager dashboard
            navigate('/manager/dashboard');
        } catch (err) {
            if (err.response?.status === 403) {
                setError('This login page is only for Managers.');
            } else if (err.response) {
                setError(err.response.data?.detail || 'Login failed.');
            } else if (err.request) {
                setError('Network Error: Cannot reach server.');
            } else {
                setError('Error: ' + err.message);
            }
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 to-teal-50 font-inter p-4">
            <div className="bg-white p-8 md:p-12 rounded-2xl shadow-xl w-full max-w-md border border-white/50 backdrop-blur-sm animate-fade-in">
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-12 h-12 bg-emerald-100 rounded-xl mb-4 text-emerald-600 shadow-sm">
                        <ShieldCheck size={24} />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">Manager Login</h1>
                    <p className="text-gray-500 text-sm">Sign in to your Manager account</p>
                </div>

                {error && (
                    <div className="bg-red-50 border border-red-100 text-red-600 p-3 rounded-lg mb-6 flex items-center gap-2 text-sm animate-fade-in">
                        <AlertCircle size={16} className="shrink-0" />
                        <span>{error}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Username</label>
                        <div className="relative group">
                            <Mail size={18} className="absolute left-3 top-3.5 text-gray-400 group-focus-within:text-emerald-500 transition-colors" />
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all bg-gray-50 focus:bg-white"
                                placeholder="Enter your username"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <div className="flex justify-between items-center mb-1.5">
                            <label className="block text-sm font-medium text-gray-700">Password</label>
                        </div>
                        <div className="relative group">
                            <Lock size={18} className="absolute left-3 top-3.5 text-gray-400 group-focus-within:text-emerald-500 transition-colors" />
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all bg-gray-50 focus:bg-white"
                                placeholder="••••••••"
                                required
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className={`w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 ${isLoading ? 'opacity-75 cursor-wait' : ''}`}
                    >
                        {isLoading ? (
                            <>
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                <span>Signing in...</span>
                            </>
                        ) : 'Sign in as Manager'}
                    </button>
                </form>

                <div className="text-center mt-8 space-y-2">
                    <p className="text-gray-500 text-sm">
                        Not a manager?{' '}
                        <Link to="/login" className="text-indigo-600 font-semibold hover:text-indigo-700 transition-colors">Learner login</Link>
                    </p>
                </div>
            </div>

            <div className="absolute bottom-6 text-gray-400 text-xs text-center w-full pointer-events-none">
                &copy; {new Date().getFullYear()} LearningTracker. All rights reserved.
            </div>
        </div>
    );
};

export default ManagerLogin;
