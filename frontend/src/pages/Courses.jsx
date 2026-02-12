import { useState, useEffect } from 'react';
import api from '../services/api';
import { Link } from 'react-router-dom';
import { BookOpen, Search, Filter } from 'lucide-react';

const Courses = () => {
    const [courses, setCourses] = useState([]);
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        // Fetch Categories
        api.get('categories/')
            .then(res => setCategories(res.data))
            .catch(err => console.error("Failed to fetch categories", err));
    }, []);

    useEffect(() => {
        setLoading(true);
        const params = {};
        if (selectedCategory) params.category = selectedCategory;

        api.get('courses/', { params })
            .then(res => setCourses(res.data))
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    }, [selectedCategory]);

    const filteredCourses = courses.filter(course =>
        course.title.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return <div style={{ color: 'white' }}>Loading courses...</div>;

    return (
        <div className="animate-fade-in">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '30px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <div style={{ width: '48px', height: '48px', background: '#e0e7ff', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <BookOpen size={24} color="var(--primary)" />
                    </div>
                    <div>
                        <h1 style={{ fontSize: '2rem', margin: 0 }}>Library</h1>
                        <p style={{ margin: 0, color: 'var(--text-muted)' }}>Explore all available courses.</p>
                    </div>
                </div>

                {/* Search Bar */}
                <div style={{ position: 'relative', width: '300px' }}>
                    <Search size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} />
                    <input
                        type="text"
                        placeholder="Search courses..."
                        className="input-search"
                        style={{ paddingLeft: '40px' }}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* Category Filter */}
            <div style={{ display: 'flex', gap: '10px', marginBottom: '30px', overflowX: 'auto', paddingBottom: '5px' }}>
                <button
                    onClick={() => setSelectedCategory(null)}
                    style={{
                        padding: '8px 16px',
                        borderRadius: '20px',
                        border: '1px solid var(--border)',
                        background: selectedCategory === null ? 'var(--primary)' : 'white',
                        color: selectedCategory === null ? 'white' : 'var(--text-main)',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        transition: 'all 0.2s'
                    }}
                >
                    All
                </button>
                {categories.map(cat => (
                    <button
                        key={cat.id}
                        onClick={() => setSelectedCategory(cat.slug)}
                        style={{
                            padding: '8px 16px',
                            borderRadius: '20px',
                            border: '1px solid var(--border)',
                            background: selectedCategory === cat.slug ? 'var(--primary)' : 'white',
                            color: selectedCategory === cat.slug ? 'white' : 'var(--text-main)',
                            cursor: 'pointer',
                            whiteSpace: 'nowrap',
                            transition: 'all 0.2s'
                        }}
                    >
                        {cat.name}
                    </button>
                ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px' }}>
                {filteredCourses.map((course, idx) => (
                    <Link to={`/courses/${course.id}`} key={course.id} style={{ animationDelay: `${idx * 100}ms` }} className="animate-scale-in">
                        <div className="card card-hover" style={{ padding: '0', height: '100%', transition: 'all 0.3s', border: '1px solid var(--border)', overflow: 'hidden' }}>
                            <div style={{ height: '160px', background: '#f1f5f9', position: 'relative' }}>
                                {course.thumbnail ? (
                                    <img src={course.thumbnail} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                ) : (
                                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #e0e7ff 0%, #f3e8ff 100%)' }}>
                                        <BookOpen size={40} color="var(--primary)" style={{ opacity: 0.5 }} />
                                    </div>
                                )}
                                <div style={{ position: 'absolute', top: '12px', right: '12px', background: 'rgba(255,255,255,0.9)', color: 'var(--text-main)', padding: '4px 8px', borderRadius: '6px', fontSize: '0.7rem', fontWeight: 'bold', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                                    {course.modules?.length || 0} MODULES
                                </div>
                            </div>
                            <div style={{ padding: '24px' }}>
                                <h3 style={{ margin: '0 0 10px 0', fontSize: '1.2rem', lineHeight: '1.4', color: 'var(--text-main)' }}>{course.title}</h3>
                                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '20px', lineHeight: '1.5' }}>
                                    {course.description.substring(0, 80)}...
                                </p>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: '#e0e7ff', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', fontWeight: 'bold' }}>
                                            A
                                        </div>
                                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Admin</span>
                                    </div>
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        {course.video_url && (
                                            <a
                                                href={course.video_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="btn-primary"
                                                style={{ padding: '8px 12px', fontSize: '0.85rem', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '5px', background: 'white', border: '1px solid var(--border)', color: 'var(--text-main)' }}
                                                onClick={(e) => e.stopPropagation()}
                                            >
                                                ▶ Watch
                                            </a>
                                        )}
                                        <button className="btn-primary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>Start</button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
};

export default Courses;
