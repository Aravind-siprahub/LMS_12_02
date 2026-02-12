import { useState, useEffect } from 'react';
import api from '../services/api';
import { Link } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';
import { Flame, Star, CheckCircle, Calendar as CalendarIcon, MoreHorizontal, ArrowUpRight, BookOpen, ArrowRight, Activity, TrendingUp } from 'lucide-react';

const Dashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('gamification/dashboard/')
            .then(res => setStats(res.data))
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <div className="p-8 text-white">Loading dashboard...</div>;
    if (!stats) return <div className="p-8 text-red-500">Failed to load dashboard data. Please make sure the backend is running.</div>;


    return (
        <div className="animate-fade-in" style={{ paddingBottom: '40px', maxWidth: '1200px', margin: '0 auto' }}>
            {/* Minimal Header */}
            <div style={{ marginBottom: '40px', marginTop: '20px' }}>
                <h1 style={{ fontSize: '2.5rem', fontWeight: '300', marginBottom: '10px', letterSpacing: '-0.5px' }}>
                    Hello, <span style={{ fontWeight: '600', color: 'var(--primary)' }}>Learner</span>
                </h1>
                <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>
                    You're on a <span style={{ color: 'var(--secondary)', fontWeight: 'bold' }}>{stats.streak} day streak</span>. Keep it up.
                </p>
            </div>

            {/* Minimal Stats Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '50px' }}>
                <div className="card-minimal">
                    <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', display: 'block', marginBottom: '5px' }}>Total XP</span>
                    <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{stats.xp}</div>
                </div>
                <div className="card-minimal">
                    <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', display: 'block', marginBottom: '5px' }}>Current Level</span>
                    <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{stats.level}</div>
                </div>
                <div className="card-minimal">
                    <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', display: 'block', marginBottom: '5px' }}>Lessons Done</span>
                    <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{stats.completed_lessons}</div>
                </div>
            </div>

            {/* Analytics Section */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '30px', marginBottom: '50px' }}>
                {/* Daily Study Time Chart */}
                <div className="card-minimal" style={{ padding: '25px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                        <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: '500' }}>Daily Study Time</h3>
                        <Activity size={20} color="var(--primary)" />
                    </div>
                    <div style={{ height: '300px', width: '100%' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={stats.activity && stats.activity.length > 0 ? stats.activity.map(log => ({ ...log, minutes: Math.round(log.study_seconds / 60), day: new Date(log.date).toLocaleDateString('en-US', { wildcard: 'short' }) })) : []}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                <XAxis dataKey="date" tickFormatter={(str) => new Date(str).toLocaleDateString('en-US', { weekday: 'short' })} axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                                <Tooltip
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                    cursor={{ fill: 'transparent' }}
                                />
                                <Bar dataKey="minutes" name="Minutes" fill="var(--primary)" radius={[4, 4, 0, 0]} barSize={40} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Weekly XP Trend Chart */}
                <div className="card-minimal" style={{ padding: '25px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                        <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: '500' }}>Weekly XP Growth</h3>
                        <TrendingUp size={20} color="#10b981" />
                    </div>
                    <div style={{ height: '300px', width: '100%' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={stats.activity}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                <XAxis dataKey="date" tickFormatter={(str) => new Date(str).toLocaleDateString('en-US', { weekday: 'short' })} axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                                <Tooltip
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                />
                                <Line type="monotone" dataKey="xp_earned" name="XP Earned" stroke="#10b981" strokeWidth={3} dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Recent Courses - Clean Grid */}
            <h2 style={{ fontSize: '1.5rem', fontWeight: '400', marginBottom: '20px', borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>
                Continue Learning
            </h2>

            {stats.recent_courses.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>No courses started yet. <Link to="/courses" style={{ color: 'var(--primary)' }}>Browse Library</Link></p>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '30px' }}>
                    {stats.recent_courses.map((course) => (
                        <Link to={`/courses/${course.id}`} key={course.id} style={{ textDecoration: 'none' }}>
                            <div className="card-minimal card-hover" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                                <div style={{ height: '160px', background: '#f1f5f9', borderRadius: '8px', marginBottom: '15px', overflow: 'hidden', position: 'relative' }}>
                                    {course.thumbnail ? (
                                        <img src={course.thumbnail.startsWith('http') ? course.thumbnail : `http://127.0.0.1:8000${course.thumbnail}`} alt={course.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    ) : (
                                        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                                            <BookOpen size={40} />
                                        </div>
                                    )}
                                    {/* Percentage Badge */}
                                    {course.progress_percentage !== undefined && (
                                        <div style={{
                                            position: 'absolute', top: '10px', right: '10px',
                                            background: 'rgba(0,0,0,0.7)', color: 'white',
                                            padding: '4px 8px', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 'bold'
                                        }}>
                                            {Math.round(course.progress_percentage)}%
                                        </div>
                                    )}
                                </div>
                                <h3 style={{ margin: '0 0 10px 0', fontSize: '1.2rem', fontWeight: '600', color: 'var(--text-main)' }}>{course.title}</h3>
                                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: '1.5', flex: 1 }}>
                                    {course.description ? course.description.substring(0, 80) + '...' : 'No description.'}
                                </p>
                                <div style={{ marginTop: '15px', display: 'flex', alignItems: 'center', color: 'var(--primary)', fontSize: '0.9rem', fontWeight: '500' }}>
                                    Resume <ArrowRight size={16} style={{ marginLeft: '5px' }} />
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}

            {/* Quick Actions Footer or Chart could go here, keeping it clean for now */}
        </div>
    );
};

export default Dashboard;
