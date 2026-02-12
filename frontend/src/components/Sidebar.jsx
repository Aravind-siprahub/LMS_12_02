import { LayoutDashboard, BookOpen, Bookmark, Trophy, BarChart2, Activity, User, LogOut } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const Sidebar = () => {
    const location = useLocation();
    const { user, logout } = useContext(AuthContext);

    const learnerMenu = [
        { title: 'Dashboard', icon: <LayoutDashboard size={20} />, path: '/' },
        { title: 'My Courses', icon: <BookOpen size={20} />, path: '/courses' },
        { title: 'Bookmarks', icon: <Bookmark size={20} />, path: '/bookmarks' },
        { title: 'Challenges', icon: <Trophy size={20} />, path: '/challenges' },
        { title: 'Leaderboard', icon: <BarChart2 size={20} />, path: '/leaderboard' },
    ];

    const managerMenu = [
        { title: 'Manager Dashboard', icon: <Activity size={20} />, path: '/manager/dashboard' },
        { title: 'Profile', icon: <User size={20} />, path: '/profile' },
    ];

    const adminMenu = [
        { title: 'Admin Dashboard', icon: <Activity size={20} />, path: '/admin/dashboard' },
        { title: 'Admin Analytics', icon: <BarChart2 size={20} />, path: '/admin/analytics' },
        { title: 'Learner Progress', icon: <BarChart2 size={20} />, path: '/admin/learner-progress' },
        { title: 'Profile', icon: <User size={20} />, path: '/profile' },
    ];

    // Pick menu based on role
    let menuItems = learnerMenu;
    if (user?.role === 'MANAGER') menuItems = managerMenu;
    if (user?.role === 'ADMIN') menuItems = adminMenu;

    return (
        <div className="w-64 bg-white h-screen fixed left-0 top-0 flex flex-col p-6 border-r border-gray-200 animate-fade-in">
            {/* Logo */}
            <div className="flex items-center gap-3 mb-10">
                <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center shadow-md">
                    <BookOpen size={18} color="white" />
                </div>
                <div>
                    <h2 className="text-lg font-bold text-gray-900 leading-tight">LLT</h2>
                    <span className="text-xs text-gray-400">Learning Tracker</span>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 space-y-1">
                {menuItems.map((item, idx) => {
                    const isActive = location.pathname === item.path ||
                        (item.path !== '/' && location.pathname.startsWith(item.path));
                    return (
                        <Link
                            to={item.path}
                            key={idx}
                            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200
                                ${isActive
                                    ? 'bg-indigo-50 text-indigo-600 font-semibold'
                                    : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'
                                }`}
                        >
                            {item.icon}
                            {item.title}
                        </Link>
                    );
                })}
            </nav>

            {/* Role badge at bottom */}
            <div className="mt-4 px-4 py-3 bg-gray-50 rounded-xl border border-gray-100 flex justify-between items-center">
                <div className="overflow-hidden">
                    <p className="text-xs text-gray-400">Signed in as</p>
                    <p className="text-sm font-semibold text-gray-700 truncate max-w-[100px]">{user?.username || '—'}</p>
                    <span className="inline-block mt-1 px-2 py-0.5 bg-indigo-100 text-indigo-600 text-xs font-medium rounded-full">
                        {user?.role || '—'}
                    </span>
                </div>
                <button
                    onClick={logout}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors ml-2"
                    title="Log Out"
                >
                    <LogOut size={18} />
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
