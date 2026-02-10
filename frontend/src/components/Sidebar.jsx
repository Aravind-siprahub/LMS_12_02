import { LayoutDashboard, BookOpen, Bookmark, Trophy, BarChart2, Award, Zap } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const Sidebar = () => {
    const location = useLocation();

    const menuItems = [
        { title: 'Dashboard', icon: <LayoutDashboard size={20} />, path: '/' },
        { title: 'My Courses', icon: <BookOpen size={20} />, path: '/courses' },
        { title: 'Bookmarks', icon: <Bookmark size={20} />, path: '/bookmarks' }, // Placeholder
        { title: 'Challenges', icon: <Trophy size={20} />, path: '/challenges' }, // Placeholder
        { title: 'Leaderboards', icon: <BarChart2 size={20} />, path: '/leaderboard' },
        { title: 'Analytics', icon: <BarChart2 size={20} />, path: '/analytics' },
        { title: 'Admin Progress', icon: <LayoutDashboard size={20} />, path: '/admin/analytics' },
        { title: 'Certificates', icon: <Award size={20} />, path: '/profile' },
    ];

    return (
        <div className="animate-fade-in" style={{
            width: '260px',
            background: 'var(--bg-sidebar)',
            height: '100vh',
            position: 'fixed',
            left: 0,
            top: 0,
            display: 'flex',
            flexDirection: 'column',
            padding: '24px',
            borderRight: '1px solid var(--border)',
            boxSizing: 'border-box'
        }}>
            {/* Logo */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '40px' }}>
                <div style={{ width: '36px', height: '36px', background: 'var(--primary)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 6px -1px var(--primary-glow)' }}>
                    <Zap size={20} color="white" fill="white" />
                </div>
                <div>
                    <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: '700', color: 'var(--text-main)' }}>InsightEd</h2>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Analytics Engine</span>
                </div>
            </div>

            {/* Nav */}
            <nav style={{ flex: 1 }}>
                {menuItems.map((item, idx) => {
                    const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
                    return (
                        <Link to={item.path} key={idx} style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '12px 16px',
                            borderRadius: '12px',
                            marginBottom: '8px',
                            background: isActive ? '#e0e7ff' : 'transparent', /* Indigo-100 */
                            color: isActive ? 'var(--primary)' : 'var(--text-muted)',
                            fontWeight: isActive ? '600' : '500',
                            transition: 'all 0.2s'
                        }}>
                            {item.icon}
                            {item.title}
                        </Link>
                    );
                })}
            </nav>

            {/* Bottom Storage Widget (Mock) */}
            <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '16px', marginBottom: '20px', border: '1px solid var(--border)' }}>
                <h4 style={{ margin: '0 0 8px 0', fontSize: '0.85rem', color: 'var(--text-main)', fontWeight: '600' }}>STORAGE</h4>
                <div style={{ height: '6px', background: '#e2e8f0', borderRadius: '3px', marginBottom: '8px' }}>
                    <div style={{ width: '75%', height: '100%', background: 'var(--primary)', borderRadius: '3px' }}></div>
                </div>
                <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>7.5GB of 10GB used</p>
            </div>

            {/* Upgrade Button */}
            <button className="btn-primary" style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                <Zap size={16} fill="white" /> Upgrade to Pro
            </button>

        </div>
    );
};

export default Sidebar;
