import { useState, useEffect } from 'react';
import api from '../services/api';
import { Trophy, Medal, Award, Crown } from 'lucide-react';

const Leaderboard = () => {
    const [leaders, setLeaders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchLeaderboard = async () => {
            try {
                // Fetch from new MongoDB Analytics API
                const res = await api.get('analytics/leaderboard/');
                setLeaders(res.data);
            } catch (error) {
                console.error("Failed to fetch leaderboard", error);
            } finally {
                setLoading(false);
            }
        };
        fetchLeaderboard();
    }, []);

    const getRankIcon = (index) => {
        switch (index) {
            case 0: return <Crown size={32} color="#fbbf24" fill="#fbbf24" />; // Gold
            case 1: return <Medal size={28} color="#94a3b8" fill="#e2e8f0" />; // Silver
            case 2: return <Medal size={28} color="#b45309" fill="#fcd34d" />; // Bronze
            default: return <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--text-muted)', width: '32px', textAlign: 'center' }}>#{index + 1}</span>;
        }
    };

    if (loading) return <div className="p-8 text-center">Loading Champions...</div>;

    return (
        <div className="animate-fade-in" style={{ maxWidth: '800px', margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                <h1 style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '10px', background: 'linear-gradient(to right, #6366f1, #ec4899)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Global Leaderboard</h1>
                <p style={{ color: 'var(--text-muted)' }}>Top learners pushing the limits this week.</p>
            </div>

            <div className="card" style={{ background: 'white', overflow: 'hidden', padding: 0 }}>
                {leaders.map((user, idx) => (
                    <div key={user._id} className="leaderboard-item" style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '20px 30px',
                        borderBottom: '1px solid var(--border)',
                        background: idx === 0 ? 'linear-gradient(to right, #fffbeb, #ffffff)' : 'transparent'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                            <div style={{ width: '40px', display: 'flex', justifyContent: 'center' }}>
                                {getRankIcon(idx)}
                            </div>

                            <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: `hsl(${idx * 40}, 70%, 80%)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: '#1e293b' }}>
                                {user._id ? user._id.toString().substring(0, 2).toUpperCase() : 'U'}
                            </div>

                            <div>
                                <h3 style={{ margin: 0, fontSize: '1.1rem' }}>We don't get Username yet (User {user._id})</h3>
                                <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>{user.lessons_completed || 0} Lessons Completed</p>
                            </div>
                        </div>

                        <div style={{ textAlign: 'right' }}>
                            <h3 style={{ margin: 0, fontSize: '1.2rem', color: 'var(--primary)' }}>{user.total_xp} XP</h3>
                        </div>
                    </div>
                ))}

                {leaders.length === 0 && (
                    <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                        No data yet. Be the first to start learning! 🚀
                    </div>
                )}
            </div>
        </div>
    );
};

export default Leaderboard;
