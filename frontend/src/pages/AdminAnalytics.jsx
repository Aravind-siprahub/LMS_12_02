import { useState, useEffect } from 'react';
import api from '../services/api';
import { Download, Filter, Search, CheckCircle } from 'lucide-react';

const AdminAnalytics = () => {
    const [progressData, setProgressData] = useState([]);
    const [learnerStatusData, setLearnerStatusData] = useState([]); // New state
    const [loading, setLoading] = useState(true);
    const [filterUser, setFilterUser] = useState('');
    const [filterCourse, setFilterCourse] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            // Fetch Progress Data
            const resProgress = await api.get('analytics/admin/progress/');
            setProgressData(resProgress.data);

            // Fetch Learner Status Data
            const resStatus = await api.get('analytics/admin/learners/');
            setLearnerStatusData(resStatus.data);
        } catch (error) {
            console.error("Failed to fetch admin analytics", error);
        } finally {
            setLoading(false);
        }
    };

    const handleExport = () => {
        window.open('http://127.0.0.1:8000/api/analytics/admin/progress/?export=true', '_blank');
    };

    // Filter Logic
    const filteredProgress = progressData.filter(item =>
        item.user.toLowerCase().includes(filterUser.toLowerCase()) &&
        item.course.toLowerCase().includes(filterCourse.toLowerCase())
    );

    return (
        <div className="animate-fade-in" style={{ maxWidth: '1200px', margin: '0 auto', paddingBottom: '40px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', marginTop: '20px' }}>
                <div>
                    <h1 style={{ fontSize: '2rem', fontWeight: '300', margin: 0 }}>Learner Progress</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Monitor course completion and video engagement.</p>
                </div>
                <button onClick={handleExport} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Download size={18} /> Export CSV
                </button>
            </div>

            {/* Filters */}
            <div className="card-minimal" style={{ padding: '20px', marginBottom: '30px', display: 'flex', gap: '20px', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)' }}>
                    <Filter size={18} /> Filters:
                </div>
                <div style={{ position: 'relative' }}>
                    <Search size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} />
                    <input
                        type="text"
                        placeholder="Search User..."
                        className="input-field"
                        style={{ paddingLeft: '36px' }}
                        value={filterUser}
                        onChange={(e) => setFilterUser(e.target.value)}
                    />
                </div>
                <div style={{ position: 'relative' }}>
                    <Search size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} />
                    <input
                        type="text"
                        placeholder="Search Course..."
                        className="input-field"
                        style={{ paddingLeft: '36px' }}
                        value={filterCourse}
                        onChange={(e) => setFilterCourse(e.target.value)}
                    />
                </div>
            </div>

            {/* Data Table */}
            <div className="card-minimal" style={{ padding: 0, overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead style={{ background: '#f8fafc', borderBottom: '1px solid var(--border)' }}>
                        <tr>
                            <th style={{ padding: '16px 24px', fontWeight: '600', color: 'var(--text-muted)', fontSize: '0.9rem' }}>User</th>
                            <th style={{ padding: '16px 24px', fontWeight: '600', color: 'var(--text-muted)', fontSize: '0.9rem' }}>Course</th>
                            <th style={{ padding: '16px 24px', fontWeight: '600', color: 'var(--text-muted)', fontSize: '0.9rem' }}>Video</th>
                            <th style={{ padding: '16px 24px', fontWeight: '600', color: 'var(--text-muted)', fontSize: '0.9rem' }}>Progress</th>
                            <th style={{ padding: '16px 24px', fontWeight: '600', color: 'var(--text-muted)', fontSize: '0.9rem' }}>Status</th>
                            <th style={{ padding: '16px 24px', fontWeight: '600', color: 'var(--text-muted)', fontSize: '0.9rem' }}>Last Active</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan="6" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Loading records...</td></tr>
                        ) : filteredProgress.length === 0 ? (
                            <tr><td colSpan="6" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>No records found.</td></tr>
                        ) : (
                            filteredProgress.map((row, idx) => (
                                <tr key={idx} style={{ borderBottom: '1px solid var(--border)' }}>
                                    <td style={{ padding: '16px 24px', fontWeight: '500' }}>{row.user}</td>
                                    <td style={{ padding: '16px 24px' }}>{row.course}</td>
                                    <td style={{ padding: '16px 24px', color: 'var(--text-muted)' }}>{row.video}</td>
                                    <td style={{ padding: '16px 24px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <div style={{ flex: 1, height: '6px', background: '#e2e8f0', borderRadius: '3px', width: '80px' }}>
                                                <div style={{ width: `${Math.min(row.progress_percent, 100)}%`, height: '100%', background: row.is_completed ? '#10b981' : 'var(--primary)', borderRadius: '3px' }}></div>
                                            </div>
                                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{Math.round(row.progress_percent)}%</span>
                                        </div>
                                    </td>
                                    <td style={{ padding: '16px 24px' }}>
                                        {row.is_completed ? (
                                            <span style={{ padding: '4px 8px', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', borderRadius: '4px', fontSize: '0.8rem', fontWeight: '600' }}>Completed</span>
                                        ) : (
                                            <span style={{ padding: '4px 8px', background: 'rgba(59, 130, 246, 0.1)', color: 'var(--primary)', borderRadius: '4px', fontSize: '0.8rem', fontWeight: '600' }}>In Progress</span>
                                        )}
                                    </td>
                                    <td style={{ padding: '16px 24px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                                        {new Date(row.last_updated).toLocaleDateString()}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
            {/* Learner Activity Section */}
            <div style={{ marginTop: '40px', background: 'white', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
                <div style={{ padding: '24px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h2 style={{ margin: 0, fontSize: '1.25rem', color: 'var(--text)' }}>Learner Activity Status</h2>
                    <button
                        onClick={() => window.open('http://127.0.0.1:8000/api/analytics/admin/learners/?export=true', '_blank')}
                        className="btn-secondary"
                        style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 12px', fontSize: '0.8rem' }}
                    >
                        <Download size={14} /> Export List
                    </button>
                </div>

                {/* We would fetch this from /admin/learners/ in a real app. For now, mocking or using same data */}
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead style={{ background: '#f8fafc' }}>
                            <tr>
                                <th style={{ padding: '16px 24px', textAlign: 'left', fontSize: '0.85rem', color: '#64748b' }}>Learner</th>
                                <th style={{ padding: '16px 24px', textAlign: 'left', fontSize: '0.85rem', color: '#64748b' }}>Status</th>
                                <th style={{ padding: '16px 24px', textAlign: 'left', fontSize: '0.85rem', color: '#64748b' }}>Enrolled</th>
                                <th style={{ padding: '16px 24px', textAlign: 'left', fontSize: '0.85rem', color: '#64748b' }}>Completed</th>
                                <th style={{ padding: '16px 24px', textAlign: 'left', fontSize: '0.85rem', color: '#64748b' }}>Progress</th>
                                <th style={{ padding: '16px 24px', textAlign: 'left', fontSize: '0.85rem', color: '#64748b' }}>Last Active</th>
                            </tr>
                        </thead>
                        <tbody>
                            {learnerStatusData.length > 0 ? (
                                learnerStatusData.map((row, index) => {
                                    // Status Badge Logic
                                    let badgeColor = '#64748b';
                                    let badgeBg = '#f1f5f9';
                                    let statusText = row.status;

                                    if (row.status === 'Active') {
                                        badgeColor = '#166534';
                                        badgeBg = '#dcfce7';
                                    } else if (row.status === 'Idle') {
                                        badgeColor = '#854d0e';
                                        badgeBg = '#fef9c3';
                                    } else {
                                        badgeColor = '#991b1b';
                                        badgeBg = '#fee2e2';
                                    }

                                    return (
                                        <tr key={index} style={{ borderBottom: '1px solid #f1f5f9', cursor: 'pointer', transition: 'background 0.2s' }}
                                            onClick={() => window.location.href = `/admin/learners/${row.id}`}
                                            onMouseEnter={(e) => e.currentTarget.style.background = '#f8fafc'}
                                            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                                        >
                                            <td style={{ padding: '16px 24px', fontWeight: '500', color: '#334155' }}>
                                                {row.username} <span style={{ color: '#94a3b8', fontWeight: 'normal' }}>({row.email})</span>
                                            </td>
                                            <td style={{ padding: '16px 24px' }}>
                                                <span style={{
                                                    padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '600',
                                                    background: badgeBg, color: badgeColor
                                                }}>{statusText}</span>
                                            </td>
                                            <td style={{ padding: '16px 24px', color: '#334155' }}>{row.enrolled_courses}</td>
                                            <td style={{ padding: '16px 24px', color: '#334155' }}>{row.completed_courses}</td>
                                            <td style={{ padding: '16px 24px' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                    <div style={{ flex: 1, height: '6px', background: '#e2e8f0', borderRadius: '3px', width: '80px' }}>
                                                        <div style={{ width: `${Math.min(row.progress_percentage || 0, 100)}%`, height: '100%', background: '#4f46e5', borderRadius: '3px' }}></div>
                                                    </div>
                                                    <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{Math.round(row.progress_percentage || 0)}%</span>
                                                </div>
                                            </td>
                                            <td style={{ padding: '16px 24px', color: '#64748b', fontSize: '13px' }}>
                                                {row.last_active ? new Date(row.last_active).toLocaleDateString() : 'Never'}
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan="5" style={{ padding: '32px', textAlign: 'center', color: '#94a3b8' }}>No learner data available.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminAnalytics;
