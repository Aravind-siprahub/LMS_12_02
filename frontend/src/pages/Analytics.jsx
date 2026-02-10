import { useState, useEffect } from 'react';
import api from '../services/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Trophy, TrendingUp, Activity, BookOpen } from 'lucide-react';

const AnalyticsDashboard = () => {
    const [data, setData] = useState(null);
    const [leaderboard, setLeaderboard] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [dashboardRes, leaderboardRes] = await Promise.all([
                    api.get('analytics/dashboard/'),
                    api.get('analytics/leaderboard/')
                ]);
                setData(dashboardRes.data);
                setLeaderboard(leaderboardRes.data);
            } catch (error) {
                console.error("Failed to load analytics", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) return <div className="p-8 text-white">Loading Analytics...</div>;

    return (
        <div className="animate-fade-in">
            <h1 style={{ fontSize: '2rem', marginBottom: '30px', fontWeight: '700' }}>Analytics Dashboard</h1>

            {/* Key Metrics */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '40px' }}>
                <div className="card" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '20px', background: 'white' }}>
                    <div style={{ padding: '12px', background: '#e0e7ff', borderRadius: '12px' }}>
                        <Activity color="var(--primary)" size={24} />
                    </div>
                    <div>
                        <p style={{ margin: 0, color: 'var(--text-muted)' }}>Weekly XP</p>
                        <h3 style={{ margin: 0, fontSize: '1.5rem' }}>{data?.weekly_activity?.reduce((acc, curr) => acc + curr.xp, 0) || 0}</h3>
                    </div>
                </div>
                <div className="card" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '20px', background: 'white' }}>
                    <div style={{ padding: '12px', background: '#dcfce7', borderRadius: '12px' }}>
                        <BookOpen color="#16a34a" size={24} />
                    </div>
                    <div>
                        <p style={{ margin: 0, color: 'var(--text-muted)' }}>Lessons</p>
                        <h3 style={{ margin: 0, fontSize: '1.5rem' }}>{data?.weekly_activity?.reduce((acc, curr) => acc + curr.count, 0) || 0}</h3>
                    </div>
                </div>
                <div className="card" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '20px', background: 'white' }}>
                    <div style={{ padding: '12px', background: '#ffedd5', borderRadius: '12px' }}>
                        <Trophy color="#ea580c" size={24} />
                    </div>
                    <div>
                        <p style={{ margin: 0, color: 'var(--text-muted)' }}>Top Rank</p>
                        <h3 style={{ margin: 0, fontSize: '1.5rem' }}>#4</h3>
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px' }}>

                {/* Weekly Activity Chart */}
                <div className="card" style={{ padding: '30px', background: 'white', minHeight: '400px' }}>
                    <h3 style={{ marginBottom: '30px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <TrendingUp size={20} /> Weekly Activity
                    </h3>
                    <div style={{ height: '300px', width: '100%' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data?.weekly_activity}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="_id" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                                <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                                <Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} />
                                <Bar dataKey="xp" fill="var(--primary)" radius={[4, 4, 0, 0]} barSize={40} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Global Leaderboard */}
                <div className="card" style={{ padding: '30px', background: 'white' }}>
                    <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Trophy size={20} color="#eab308" /> Global Leaders
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        {leaderboard.map((user, idx) => (
                            <div key={user._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px', background: idx < 3 ? '#fffbeb' : '#f8fafc', borderRadius: '8px', border: idx < 3 ? '1px solid #fcd34d' : '1px solid transparent' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    <span style={{ fontWeight: 'bold', width: '24px', color: idx < 3 ? '#d97706' : '#64748b' }}>#{idx + 1}</span>
                                    <span style={{ fontWeight: '500' }}>User {user._id}</span>
                                </div>
                                <span style={{ fontWeight: 'bold', color: 'var(--primary)' }}>{user.total_xp} XP</span>
                            </div>
                        ))}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default AnalyticsDashboard;
