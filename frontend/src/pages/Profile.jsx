import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import { User, Mail, CheckCircle, Clock, BookOpen, BarChart2 } from 'lucide-react';

const Profile = () => {
    const { user } = useContext(AuthContext);
    const [profileData, setProfileData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('users/profile/')
            .then(res => setProfileData(res.data))
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <div style={{ color: 'white' }}>Loading profile...</div>;

    const stats = [
        { label: 'Courses', value: profileData?.total_courses || 0, icon: <BookOpen color="#a855f7" />, color: 'rgba(168, 85, 247, 0.1)' },
        { label: 'Completed', value: profileData?.completed_count || 0, icon: <CheckCircle color="#34d399" />, color: 'rgba(52, 211, 153, 0.1)' },
        { label: 'Hours', value: '12.5', icon: <Clock color="#fbbf24" />, color: 'rgba(251, 191, 36, 0.1)' }, // Mock data
        { label: 'XP', value: '12,450', icon: <BarChart2 color="#f472b6" />, color: 'rgba(244, 114, 182, 0.1)' },
    ];

    return (
        <div className="animate-fade-in">
            <h1 style={{ fontSize: '2rem', marginBottom: '30px', color: 'var(--text-main)', fontWeight: '700', letterSpacing: '-0.5px' }}>My Profile</h1>

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 2fr', gap: '30px', alignItems: 'start' }}>
                {/* Profile Card */}
                <div className="card" style={{ textAlign: 'center', padding: '40px', background: 'white', border: '1px solid var(--border)', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
                    <div style={{
                        width: '120px',
                        height: '120px',
                        borderRadius: '50%',
                        background: '#fce7f3',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 24px auto',
                        boxShadow: '0 10px 15px -3px rgba(236, 72, 153, 0.2)'
                    }}>
                        <User size={60} color="#ec4899" />
                    </div>

                    <h2 style={{ margin: '0 0 8px 0', fontSize: '1.5rem', color: 'var(--text-main)' }}>{user?.username}</h2>
                    <p style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '30px', fontSize: '0.95rem' }}>
                        <Mail size={16} /> user@example.com
                    </p>

                    <button className="btn-primary" style={{ width: '100%', padding: '12px', fontSize: '1rem' }}>Edit Profile</button>
                </div>

                {/* Stats & Activity */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>

                    {/* Stats Grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px' }}>
                        {stats.map((stat, idx) => (
                            <div key={idx} className="card card-hover" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '24px', background: 'white', border: '1px solid var(--border)' }}>
                                <div style={{ width: '60px', height: '60px', borderRadius: '16px', background: stat.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    {stat.icon}
                                </div>
                                <div>
                                    <h3 style={{ margin: 0, fontSize: '1.8rem', color: 'var(--text-main)' }}>{stat.value}</h3>
                                    <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.95rem', fontWeight: '500' }}>{stat.label}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Recent Activity (Mock) */}
                    <div className="card" style={{ background: 'white', border: '1px solid var(--border)', padding: '30px' }}>
                        <h3 style={{ marginBottom: '24px', fontSize: '1.2rem', color: 'var(--text-main)' }}>Recent Activity</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                            {[1, 2, 3].map((i) => (
                                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '16px', paddingBottom: '20px', borderBottom: i < 3 ? '1px solid var(--border)' : 'none' }}>
                                    <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#34d399', marginTop: '6px' }}></div>
                                    <div>
                                        <p style={{ margin: '0 0 6px 0', fontSize: '1rem', color: 'var(--text-main)' }}>Completed <b style={{ color: 'var(--primary)' }}>React Hooks Module</b></p>
                                        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>2 hours ago</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default Profile;
