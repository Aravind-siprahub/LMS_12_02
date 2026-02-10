import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { ArrowLeft, BookOpen, CheckCircle, Clock, Award } from 'lucide-react';

const AdminLearnerDetail = () => {
    const { id } = useParams();
    const [learner, setLearner] = useState(null);
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDetail = async () => {
            try {
                const response = await api.get(`analytics/admin/learners/${id}/`);
                setLearner(response.data.user);
                setCourses(response.data.courses);
            } catch (error) {
                console.error("Failed to fetch learner detail", error);
            } finally {
                setLoading(false);
            }
        };
        fetchDetail();
    }, [id]);

    if (loading) return <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>Loading learner details...</div>;
    if (!learner) return <div style={{ padding: '40px', textAlign: 'center', color: '#ef4444' }}>Learner not found</div>;

    return (
        <div className="animate-fade-in" style={{ maxWidth: '1000px', margin: '0 auto', paddingBottom: '40px' }}>
            <div style={{ padding: '20px 0' }}>
                <Link to="/admin/analytics" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: '#64748b', textDecoration: 'none', marginBottom: '20px', fontSize: '0.9rem' }}>
                    <ArrowLeft size={16} /> Back to Dashboard
                </Link>

                <h1 style={{ fontSize: '2rem', fontWeight: '300', margin: '0 0 8px 0', color: '#1e293b' }}>{learner.username}</h1>
                <p style={{ color: '#64748b', margin: 0 }}>{learner.email}</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px', marginTop: '20px' }}>
                {courses.length === 0 ? (
                    <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '40px', background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', color: '#94a3b8' }}>
                        No courses started yet.
                    </div>
                ) : (
                    courses.map(course => (
                        <div key={course.id} className="card-minimal" style={{ padding: '0', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                            <div style={{ height: '140px', background: '#f1f5f9', position: 'relative', overflow: 'hidden' }}>
                                {course.thumbnail ? (
                                    <img src={course.thumbnail} alt={course.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                ) : (
                                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#e0e7ff' }}>
                                        <BookOpen size={40} color="#6366f1" opacity={0.5} />
                                    </div>
                                )}
                                {course.is_completed && (
                                    <div style={{ position: 'absolute', top: '12px', right: '12px', background: '#10b981', color: 'white', padding: '4px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <Award size={12} /> Completed
                                    </div>
                                )}
                            </div>

                            <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                                <h3 style={{ margin: '0 0 12px 0', fontSize: '1.1rem', fontWeight: '600', color: '#1e293b' }}>{course.title}</h3>

                                <div style={{ marginTop: 'auto' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.85rem', color: '#64748b' }}>
                                        <span>Progress</span>
                                        <span style={{ fontWeight: '600', color: '#4f46e5' }}>{course.progress_percentage}%</span>
                                    </div>
                                    <div style={{ height: '8px', background: '#f1f5f9', borderRadius: '4px', overflow: 'hidden', marginBottom: '16px' }}>
                                        <div style={{ width: `${course.progress_percentage}%`, height: '100%', background: course.is_completed ? '#10b981' : '#4f46e5', borderRadius: '4px' }}></div>
                                    </div>

                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#94a3b8', borderTop: '1px solid #f1f5f9', paddingTop: '12px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            <CheckCircle size={14} /> {course.completed_videos} / {course.total_videos} Videos
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            <Clock size={14} /> {course.last_accessed ? new Date(course.last_accessed).toLocaleDateString() : 'Never'}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default AdminLearnerDetail;
