import { useState, useEffect } from 'react';
import { Trophy, CheckCircle, Lock } from 'lucide-react';
import api from '../services/api';

const Challenges = () => {
    const [challenges, setChallenges] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchChallenges = async () => {
            try {
                const res = await api.get('gamification/challenges/');
                setChallenges(res.data);
            } catch (error) {
                console.error("Failed to fetch challenges", error);
            } finally {
                setLoading(false);
            }
        };
        fetchChallenges();
    }, []);

    if (loading) return <div className="p-8 text-center">Loading Challenges...</div>;

    return (
        <div className="animate-fade-in">
            <h1 style={{ fontSize: '2rem', marginBottom: '30px', fontWeight: '700' }}>Daily Challenges</h1>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px' }}>
                {challenges.map(item => (
                    <div key={item.id} className="card" style={{ padding: '24px', background: 'white', position: 'relative', overflow: 'hidden', opacity: item.completed ? 0.8 : 1 }}>
                        <div style={{ position: 'absolute', top: 0, right: 0, padding: '8px 16px', background: item.completed ? '#10b981' : '#ec4899', color: 'white', borderBottomLeftRadius: '12px', fontSize: '0.8rem', fontWeight: 'bold' }}>
                            {item.completed ? 'COMPLETED' : `${item.xp_reward} XP`}
                        </div>

                        <div style={{ marginBottom: '20px', width: '50px', height: '50px', background: item.completed ? '#d1fae5' : '#fce7f3', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            {item.completed ? <CheckCircle color="#059669" size={24} /> : <Trophy color="#db2777" size={24} />}
                        </div>

                        <h3 style={{ margin: '0 0 8px 0' }}>{item.title}</h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '20px' }}>{item.description}</p>

                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--text-main)', marginBottom: '8px' }}>
                            <span>Progress</span>
                            <span>{item.current_count} / {item.goal_count}</span>
                        </div>
                        <div style={{ width: '100%', height: '8px', background: '#f1f5f9', borderRadius: '4px' }}>
                            <div style={{ width: `${Math.min((item.current_count / item.goal_count) * 100, 100)}%`, height: '100%', background: item.completed ? '#10b981' : 'linear-gradient(90deg, #ec4899, #8b5cf6)', borderRadius: '4px' }}></div>
                        </div>
                    </div>
                ))}

                {challenges.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)', gridColumn: '1 / -1' }}>
                        <h3>No active challenges right now.</h3>
                        <p>Check back later for more opportunities to earn XP!</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Challenges;
