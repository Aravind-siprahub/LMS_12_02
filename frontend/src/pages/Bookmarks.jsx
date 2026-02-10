import { useState, useEffect } from 'react';
import { Bookmark, LayoutGrid, List as ListIcon } from 'lucide-react';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';

const Bookmarks = () => {
    const [bookmarks, setBookmarks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState('grid');
    const navigate = useNavigate();

    useEffect(() => {
        const fetchBookmarks = async () => {
            try {
                const res = await api.get('courses/bookmarks/');
                setBookmarks(res.data);
            } catch (error) {
                console.error("Failed to fetch bookmarks", error);
            } finally {
                setLoading(false);
            }
        };
        fetchBookmarks();
    }, []);

    if (loading) return <div className="p-8 text-center">Loading Bookmarks...</div>;

    return (
        <div className="animate-fade-in">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '30px' }}>
                <div>
                    <h1 style={{ fontSize: '2rem', margin: 0, fontWeight: '700' }}>My Bookmarks</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Saved courses for later.</p>
                </div>
                <div style={{ background: 'white', border: '1px solid var(--border)', borderRadius: '8px', padding: '4px', display: 'flex' }}>
                    <button onClick={() => setViewMode('grid')} style={{ padding: '8px', background: viewMode === 'grid' ? '#f1f5f9' : 'transparent', border: 'none', borderRadius: '6px', cursor: 'pointer' }}><LayoutGrid size={20} color="var(--text-main)" /></button>
                    <button onClick={() => setViewMode('list')} style={{ padding: '8px', background: viewMode === 'list' ? '#f1f5f9' : 'transparent', border: 'none', borderRadius: '6px', cursor: 'pointer' }}><ListIcon size={20} color="var(--text-main)" /></button>
                </div>
            </div>

            {bookmarks.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
                    <Bookmark size={48} style={{ opacity: 0.2, marginBottom: '20px' }} />
                    <h3>No bookmarks yet.</h3>
                    <p>Go to a course and click the bookmark icon to save it here!</p>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: viewMode === 'grid' ? 'repeat(auto-fill, minmax(300px, 1fr))' : '1fr', gap: '20px' }}>
                    {bookmarks.map(course => (
                        <div key={course.id} className="card card-hover" style={{ padding: '24px', background: 'white', display: viewMode === 'list' ? 'flex' : 'block', alignItems: 'center', gap: '20px' }}>
                            <div style={{ width: viewMode === 'list' ? '60px' : '100%', height: viewMode === 'list' ? '60px' : '140px', background: '#e0e7ff', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: viewMode === 'list' ? 0 : '16px', overflow: 'hidden' }}>
                                {course.thumbnail ? (
                                    <img src={course.thumbnail} alt={course.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                ) : (
                                    <Bookmark size={viewMode === 'list' ? 24 : 40} color="var(--primary)" />
                                )}
                            </div>
                            <div style={{ flex: 1 }}>
                                <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--primary)', textTransform: 'uppercase' }}>Course</span>
                                <h3 style={{ margin: '4px 0 8px 0' }}>{course.title}</h3>
                            </div>
                            <button onClick={() => navigate(`/courses/${course.id}`)} className="btn-primary" style={{ padding: '8px 16px', fontSize: '0.9rem', height: 'fit-content' }}>Resume</button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Bookmarks;
