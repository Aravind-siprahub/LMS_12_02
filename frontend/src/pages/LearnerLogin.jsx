import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, Mail, AlertCircle, Check, Eye, EyeOff, User } from 'lucide-react';
import loginIllustration from '../assets/login_illustration.png';

const LearnerLogin = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            // X-Login-Type: Learner — backend will reject non-learners
            await login(username, password, 'Learner');
            // Only learners reach here — redirect to learner dashboard
            navigate('/');
        } catch (err) {
            if (err.response?.status === 403) {
                setError('This login page is only for Learners.');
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
        <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50 flex items-center justify-center p-4 font-inter">
            {/* Main Card */}
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-5xl overflow-hidden flex flex-col md:flex-row min-h-[600px] animate-fade-in border border-white/50">

                {/* Left Side - Login Form */}
                <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-center relative order-1 md:order-1">
                    {/* Logo */}
                    <div className="flex items-center gap-2 mb-10">
                        <div className="w-10 h-10 bg-emerald-600 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-emerald-200">
                            LP
                        </div>
                        <span className="text-2xl font-bold text-gray-800 tracking-tight">Learn<span className="text-emerald-600">PRO</span></span>
                    </div>

                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-gray-900 mb-2">Employee Login</h1>
                        <p className="text-gray-500">Welcome back! Please login to access your dashboard.</p>
                    </div>

                    {error && (
                        <div className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-lg mb-6 flex items-start gap-3 text-sm animate-fade-in">
                            <AlertCircle size={18} className="shrink-0 mt-0.5" />
                            <span>{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5 ml-1">Username</label>
                            <div className="relative group">
                                <User size={20} className="absolute left-3 top-3.5 text-gray-400 group-focus-within:text-emerald-600 transition-colors" />
                                <input
                                    type="text"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all bg-gray-50/50 focus:bg-white"
                                    placeholder="Enter your username"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <div className="flex justify-between items-center mb-1.5 ml-1">
                                <label className="block text-sm font-medium text-gray-700">Password</label>
                                <a href="#" className="text-xs font-semibold text-emerald-600 hover:text-emerald-700">Forgot password?</a>
                            </div>
                            <div className="relative group">
                                <Lock size={20} className="absolute left-3 top-3.5 text-gray-400 group-focus-within:text-emerald-600 transition-colors" />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full pl-10 pr-12 py-3 rounded-lg border border-gray-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all bg-gray-50/50 focus:bg-white"
                                    placeholder="••••••••"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-600 focus:outline-none"
                                >
                                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                        </div>

                        <div className="flex items-center">
                            <input
                                id="terms"
                                type="checkbox"
                                className="h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-gray-300 rounded cursor-pointer"
                                required
                            />
                            <label htmlFor="terms" className="ml-2 block text-sm text-gray-500 cursor-pointer select-none">
                                I agree to the <a href="#" className="text-emerald-600 hover:underline">Terms & Conditions</a>
                            </label>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className={`w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg shadow-lg shadow-emerald-200 hover:shadow-xl transition-all duration-200 flex items-center justify-center gap-2 transform active:scale-[0.99] ${isLoading ? 'opacity-75 cursor-wait' : ''}`}
                        >
                            {isLoading ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    <span>Signing in...</span>
                                </>
                            ) : (
                                <span>Sign In</span>
                            )}
                        </button>
                    </form>

                    <div className="mt-8 text-center">
                        <p className="text-gray-400 text-xs">
                            <Link to="/manager/login" className="hover:text-emerald-600 transition-colors">Admin Access</Link> • <Link to="/signup" className="hover:text-emerald-600 transition-colors">Create Account</Link>
                        </p>
                    </div>
                </div>

                {/* Right Side - Illustration */}
                <div className="w-full md:w-1/2 bg-emerald-50/50 flex items-center justify-center p-8 md:p-12 relative overflow-hidden order-2 md:order-2">
                    <img
                        src={loginIllustration}
                        alt="Secure Access"
                        className="w-full max-w-[80%] object-contain rounded-2xl shadow-xl animate-scale-in"
                    />
                </div>
            </div>

            <div className="absolute bottom-6 text-emerald-900/20 text-xs font-medium">
                © {new Date().getFullYear()} LearnPRO Enterprise Solution
            </div>
        </div>
    );
};

export default LearnerLogin;
