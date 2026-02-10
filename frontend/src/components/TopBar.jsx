import { Search, Bell, Settings, User } from 'lucide-react';
import { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';

const TopBar = () => {
    const { user, logout } = useContext(AuthContext);
    const [showNotifications, setShowNotifications] = useState(false);
    const [showSettings, setShowSettings] = useState(false);

    // Close dropdowns when clicking outside could be added here with a custom hook or event listener
    // For now, simpler toggle logic

    const handleLogout = () => {
        logout();
        window.location.href = '/login';
    };

    return (
        <div style={{
            height: '80px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 40px',
            marginBottom: '20px',
            position: 'relative' // For absolute positioning clarity if needed
        }}>
            {/* Search */}
            <div style={{ width: '400px', position: 'relative' }}>
                <Search size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} />
                <input type="text" placeholder="Search analytics, courses, or events..." className="input-search" style={{ paddingLeft: '40px' }} />
            </div>

            {/* Right Side */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', color: 'var(--text-muted)', position: 'relative' }}>

                    {/* Notification Icon */}
                    <div style={{ position: 'relative', cursor: 'pointer' }} onClick={() => { setShowNotifications(!showNotifications); setShowSettings(false); }}>
                        <Bell size={20} />
                        {/* Notification Dot */}
                        <div style={{ position: 'absolute', top: '-1px', right: '-1px', width: '8px', height: '8px', background: '#ef4444', borderRadius: '50%', border: '2px solid var(--bg-main)' }}></div>
                    </div>

                    {/* Notification Dropdown */}
                    {showNotifications && (
                        <div className="animate-fade-in" style={{
                            position: 'absolute',
                            top: '40px',
                            right: '-60px',
                            width: '320px',
                            background: 'white',
                            borderRadius: '12px',
                            boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                            border: '1px solid var(--border)',
                            zIndex: 1000,
                            overflow: 'hidden'
                        }}>
                            <div style={{ padding: '16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <h4 style={{ margin: 0, fontSize: '0.9rem', fontWeight: '600' }}>Notifications</h4>
                                <span style={{ fontSize: '0.75rem', color: 'var(--primary)', cursor: 'pointer' }}>Mark all read</span>
                            </div>
                            <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                                {[
                                    { id: 1, text: "New Python course added", time: "2 hours ago", type: 'course' },
                                    { id: 2, text: "You completed the 'React Basics' quiz", time: "5 hours ago", type: 'success' },
                                    { id: 3, text: "Welcome to InsightEd Pro!", time: "1 day ago", type: 'info' }
                                ].map(notif => (
                                    <div key={notif.id} style={{ padding: '12px 16px', borderBottom: '1px solid var(--bg-main)', cursor: 'pointer', transition: 'background 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-main)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                                        <p style={{ margin: '0 0 4px 0', fontSize: '0.85rem', color: 'var(--text-main)' }}>{notif.text}</p>
                                        <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>{notif.time}</p>
                                    </div>
                                ))}
                            </div>
                            <div style={{ padding: '12px', textAlign: 'center', background: 'var(--bg-main)', borderTop: '1px solid var(--border)', fontSize: '0.8rem', color: 'var(--text-muted)', cursor: 'pointer' }}>
                                View all notifications
                            </div>
                        </div>
                    )}

                    {/* Settings Icon */}
                    <div style={{ position: 'relative', cursor: 'pointer' }} onClick={() => { setShowSettings(!showSettings); setShowNotifications(false); }}>
                        <Settings size={20} />
                    </div>

                    {/* Settings Dropdown */}
                    {showSettings && (
                        <div className="animate-fade-in" style={{
                            position: 'absolute',
                            top: '40px',
                            right: '0',
                            width: '220px',
                            background: 'white',
                            borderRadius: '12px',
                            boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                            border: '1px solid var(--border)',
                            zIndex: 1000,
                            padding: '8px 0'
                        }}>
                            <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', marginBottom: '8px' }}>
                                <p style={{ margin: 0, fontWeight: '600', fontSize: '0.9rem' }}>{user?.username || 'User'}</p>
                                <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>Pro Member</p>
                            </div>

                            {['My Profile', 'Account Settings', 'Billing', 'Help & Support'].map(item => (
                                <div key={item} style={{ padding: '10px 16px', fontSize: '0.9rem', color: 'var(--text-main)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
                                    onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-main)'}
                                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                                    {item}
                                </div>
                            ))}

                            <div style={{ borderTop: '1px solid var(--border)', margin: '8px 0' }}></div>

                            <div onClick={handleLogout} style={{ padding: '10px 16px', fontSize: '0.9rem', color: '#ef4444', cursor: 'pointer', fontWeight: '500' }}
                                onMouseEnter={e => e.currentTarget.style.background = '#fef2f2'}
                                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                                Sign Out
                            </div>
                        </div>
                    )}

                </div>

                <div style={{ width: '1px', height: '24px', background: 'var(--border)' }}></div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ textAlign: 'right' }}>
                        <h4 style={{ margin: 0, fontSize: '0.9rem' }}>{user?.username || 'Guest'}</h4>
                        <span style={{ fontSize: '0.7rem', color: 'var(--primary)', fontWeight: 'bold' }}>PRO MEMBER</span>
                    </div>
                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#e0e7ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <User size={24} color="var(--primary)" />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TopBar;
