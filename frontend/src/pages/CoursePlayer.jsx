import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import api from '../services/api';
import ChatComponent from '../components/ChatComponent';

const CoursePlayer = () => {
    const { id } = useParams();
    const [course, setCourse] = useState(null);
    const [currentContent, setCurrentContent] = useState(null);
    const [loading, setLoading] = useState(true);

    // Quiz State
    const [quizAnswers, setQuizAnswers] = useState({});
    const [quizResult, setQuizResult] = useState(null);

    // Notes State
    const [notes, setNotes] = useState([]);
    const [newNote, setNewNote] = useState('');

    useEffect(() => {
        const fetchCourse = async () => {
            try {
                const response = await api.get(`courses/${id}/`);
                setCourse(response.data);
                if (response.data.modules.length > 0) {
                    if (response.data.modules[0].videos.length > 0) {
                        setCurrentContent({ type: 'video', data: response.data.modules[0].videos[0] });
                    }
                    else if (response.data.modules[0].quizzes.length > 0) {
                        setCurrentContent({ type: 'quiz', data: response.data.modules[0].quizzes[0] });
                    }
                }
            } catch (error) {
                console.error("Failed to fetch course", error);
            } finally {
                setLoading(false);
            }
        };

        fetchCourse();
    }, [id]);

    useEffect(() => {
        if (currentContent?.type === 'video') {
            const fetchNotes = async () => {
                try {
                    const response = await api.get(`tracking/notes/?video=${currentContent.data.id}`);
                    setNotes(response.data);
                } catch (error) {
                    console.error("Failed to fetch notes", error);
                }
            };
            fetchNotes();
        }
    }, [currentContent]);

    const handleContentSelect = (type, data) => {
        setCurrentContent({ type, data });
        setQuizAnswers({});
        setQuizResult(null);
        setNotes([]);
    };

    // Heartbeat System
    useEffect(() => {
        let interval = null;
        if (currentContent?.type === 'video' && !currentContent.data.is_completed) {
            interval = setInterval(() => {
                const videoElement = document.querySelector('video');
                if (videoElement && !videoElement.paused && !videoElement.ended) {
                    const time = videoElement.currentTime;
                    // Send Heartbeat
                    api.post('tracking/update/', {
                        video: currentContent.data.id,
                        last_watched_timestamp: Math.floor(time)
                    }).then(res => {
                        if (res.data.completed) alert("Video Completed! (+10 XP)");
                    }).catch(err => {
                        if (err.response && err.response.status === 409) {
                            console.warn("Security Warning: Invalid Progress Jump");
                            // Optional: Reset video time? videoElement.currentTime -= 5;
                        }
                    });
                }
            }, 10000); // 10 Seconds Heartbeat
        }
        return () => clearInterval(interval);
    }, [currentContent]);

    const handleVideoTimeUpdate = (e) => {
        // UI updates only (progress bar is read-only anyway)
    };

    const handleVideoEnded = () => {
        const video = currentContent.data;
        api.post('tracking/update/', {
            video: video.id,
            last_watched_timestamp: Math.floor(video.duration || 0)
        });
    };

    const handleQuizSubmit = async () => {
        try {
            const response = await api.post(`quizzes/${currentContent.data.id}/submit/`, {
                answers: quizAnswers
            });
            setQuizResult(response.data);
        } catch (error) {
            console.error("Quiz submission failed", error);
            alert("Failed to submit quiz");
        }
    };

    const handleAddNote = async () => {
        if (!newNote.trim()) return;
        const videoElement = document.querySelector('video');
        const timestamp = videoElement ? Math.floor(videoElement.currentTime) : 0;

        try {
            const response = await api.post('tracking/notes/', {
                video: currentContent.data.id,
                content: newNote,
                timestamp: timestamp
            });
            setNotes([...notes, response.data]);
            setNewNote('');
        } catch (error) {
            console.error("Failed to save note", error);
            alert("Failed to save note");
        }
    };

    if (loading) return <div>Loading Player...</div>;
    if (!course) return <div>Course not found</div>;

    // Helper to get embed URL
    const getEmbedUrl = (url) => {
        if (!url) return null;

        // Handle YouTube
        if (url.includes('youtube.com') || url.includes('youtu.be')) {
            let videoId = '';
            if (url.includes('youtu.be')) {
                videoId = url.split('/').pop().split('?')[0];
            } else if (url.includes('watch?v=')) {
                videoId = url.split('watch?v=')[1].split('&')[0];
            } else if (url.includes('embed/')) {
                videoId = url.split('embed/')[1].split('?')[0];
            }
            return `https://www.youtube.com/embed/${videoId}`;
        }

        return url; // Return original for other types (or handle Vimeo etc later)
    };

    return (
        <div style={{ display: 'flex', height: '100vh', flexDirection: 'column', background: 'var(--bg-main)', color: 'var(--text-main)' }}>
            {/* Minimal Header */}
            <div style={{ padding: '0 24px', height: '64px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'white' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                    <Link to="/" style={{ textDecoration: 'none', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem' }}>
                        <ArrowRight size={16} style={{ transform: 'rotate(180deg)' }} /> Back
                    </Link>
                    <div style={{ width: '1px', height: '20px', background: 'var(--border)' }}></div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <h2 style={{ fontSize: '1rem', fontWeight: '500', margin: 0, letterSpacing: '0.5px' }}>{course.title}</h2>
                        {course.is_completed && (
                            <button
                                onClick={() => window.open(`http://127.0.0.1:8000/api/tracking/certificate/download/${course.id}/`, '_blank')}
                                style={{
                                    padding: '6px 12px',
                                    background: '#ec4899',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '6px',
                                    cursor: 'pointer',
                                    fontSize: '0.8rem',
                                    display: 'flex', alignItems: 'center', gap: '6px',
                                    animation: 'fade-in 0.5s ease-out'
                                }}
                            >
                                <ArrowRight size={12} style={{ transform: 'rotate(90deg)' }} /> Certificate
                            </button>
                        )}
                    </div>
                </div>
            </div>

            <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
                {/* Main Content Area */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#000', justifyContent: 'center' }}>
                    {currentContent?.type === 'video' ? (
                        <div style={{ width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                            {(currentContent.data.video_url && getEmbedUrl(currentContent.data.video_url).includes('youtube.com/embed')) ? (
                                <iframe
                                    width="100%"
                                    height="100%"
                                    src={getEmbedUrl(currentContent.data.video_url)}
                                    title={currentContent.data.title}
                                    frameBorder="0"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                    style={{ border: 'none' }}
                                ></iframe>
                            ) : (
                                <div className="secure-player-wrapper" style={{ position: 'relative', width: '100%', height: '100%', background: 'black', display: 'flex', flexDirection: 'column' }}>
                                    {/* Video Element */}
                                    <video
                                        ref={(el) => {
                                            if (el) {
                                                el.playbackRate = 1.0; // Enforce normal speed
                                                // Anti-cheat: Pause on blur/tab switch
                                                window.onblur = () => el.pause();
                                                document.onvisibilitychange = () => {
                                                    if (document.hidden) el.pause();
                                                };
                                                // Disable context menu
                                                el.oncontextmenu = (e) => e.preventDefault();

                                                // Disable seeking via keyboard
                                                el.onkeydown = (e) => {
                                                    if (['ArrowRight', 'ArrowLeft', 'l', 'j'].includes(e.key)) {
                                                        e.preventDefault();
                                                    }
                                                };
                                            }
                                        }}
                                        key={currentContent.data.id}
                                        width="100%"
                                        height="100%"
                                        src={currentContent.data.video_url || `http://127.0.0.1:8000${currentContent.data.video_file}`}
                                        onTimeUpdate={(e) => {
                                            handleVideoTimeUpdate(e);
                                            // Force speed reset constantly incase user uses console
                                            if (e.target.playbackRate !== 1.0) e.target.playbackRate = 1.0;
                                        }}
                                        onEnded={handleVideoEnded}
                                        controls={false} // Disable native controls
                                        playsInline
                                        disablePictureInPicture
                                        style={{ flex: 1, pointerEvents: 'auto' }} // pointerEvents auto to allow clicking to pause if valid
                                        onClick={(e) => e.target.paused ? e.target.play() : e.target.pause()}
                                    >
                                        Your browser does not support the video tag.
                                    </video>

                                    {/* Custom Secure Controls */}
                                    <div className="secure-controls" style={{
                                        position: 'absolute', bottom: 0, left: 0, right: 0,
                                        padding: '10px 20px', background: 'linear-gradient(to top, rgba(0,0,0,0.9), transparent)',
                                        display: 'flex', alignItems: 'center', gap: '15px',
                                        opacity: 1, transition: 'opacity 0.3s'
                                    }}>
                                        <button
                                            onClick={(e) => {
                                                const vid = e.target.closest('.secure-player-wrapper').querySelector('video');
                                                if (vid.paused) vid.play(); else vid.pause();
                                            }}
                                            style={{ background: 'white', border: 'none', borderRadius: '50%', width: '40px', height: '40px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 10px rgba(0,0,0,0.2)' }}
                                        >
                                            <span style={{ fontSize: '18px', color: 'black', marginLeft: '2px' }}>▶</span>
                                        </button>

                                        {/* Read-only Progress Bar */}
                                        <div style={{ flex: 1, height: '6px', background: 'rgba(255,255,255,0.2)', borderRadius: '3px', overflow: 'hidden', position: 'relative' }}>
                                            <div
                                                className="progress-fill"
                                                style={{
                                                    width: '0%',
                                                    height: '100%',
                                                    background: 'var(--primary)',
                                                    boxShadow: '0 0 10px var(--primary)',
                                                    transition: 'width 0.2s linear'
                                                }}
                                                ref={(el) => {
                                                    // Update progress bar visually
                                                    if (el) {
                                                        const update = () => {
                                                            const vid = el.closest('.secure-player-wrapper')?.querySelector('video');
                                                            if (vid && vid.duration) {
                                                                el.style.width = `${(vid.currentTime / vid.duration) * 100}%`;
                                                            }
                                                            requestAnimationFrame(update);
                                                        };
                                                        requestAnimationFrame(update);
                                                    }
                                                }}
                                            ></div>
                                        </div>

                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                                            <span style={{ color: 'white', fontSize: '0.75rem', fontWeight: '600', letterSpacing: '0.5px' }}>SECURE PLAYBACK</span>
                                            <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.65rem' }}>No Skipping Allowed</span>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : currentContent?.type === 'quiz' ? (
                        <div style={{ flex: 1, background: 'var(--bg-main)', padding: '40px', overflowY: 'auto', display: 'flex', justifyContent: 'center' }}>
                            {/* ... (Quiz Render) ... */}
                            <div className="card-minimal" style={{ width: '100%', maxWidth: '800px', padding: '0px', height: 'fit-content', border: 'none', background: 'transparent', boxShadow: 'none' }}>
                                <h1 style={{ marginBottom: '10px', fontSize: '2rem', fontWeight: '300' }}>{currentContent.data.title}</h1>
                                <p style={{ color: 'var(--text-muted)', marginBottom: '40px', fontSize: '1.1rem' }}>{currentContent.data.description}</p>

                                {quizResult ? (
                                    <div style={{ padding: '24px', background: quizResult.passed ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)', borderRadius: '12px', border: `1px solid ${quizResult.passed ? '#10b981' : '#ef4444'}` }}>
                                        <h3 style={{ marginTop: 0, fontSize: '1.5rem' }}>Score: {quizResult.score} / {currentContent.data.questions.length}</h3>
                                        <p style={{ fontSize: '1.1rem' }}>{quizResult.passed ? "Excellent work! You passed! 🎉" : "Not quite there yet. Please try again."}</p>
                                        <button onClick={() => setQuizResult(null)} className="btn-primary" style={{ marginTop: '20px' }}>Retry Quiz</button>
                                    </div>
                                ) : (
                                    <div>
                                        {currentContent.data.questions.map((q, idx) => (
                                            <div key={q.id} style={{ marginBottom: '40px' }}>
                                                <h4 style={{ marginBottom: '20px', fontSize: '1.2rem', fontWeight: '500' }}>{idx + 1}. {q.text}</h4>
                                                {q.choices.map(choice => (
                                                    <label key={choice.id} style={{ display: 'block', padding: '16px', borderRadius: '12px', border: '1px solid var(--border)', marginBottom: '12px', cursor: 'pointer', transition: 'all 0.2s', background: 'white' }}
                                                        onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--primary)'}
                                                        onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border)'}
                                                    >
                                                        <input
                                                            type="radio"
                                                            name={`q-${q.id}`}
                                                            value={choice.id}
                                                            checked={quizAnswers[q.id] === String(choice.id) || quizAnswers[q.id] === choice.id}
                                                            onChange={(e) => setQuizAnswers({ ...quizAnswers, [q.id]: parseInt(e.target.value) })}
                                                            style={{ marginRight: '16px', transform: 'scale(1.2)' }}
                                                        />
                                                        {choice.text}
                                                    </label>
                                                ))}
                                            </div>
                                        ))}
                                        <button onClick={handleQuizSubmit} className="btn-primary" style={{ width: '100%', padding: '16px', fontSize: '1.1rem' }}>Submit Quiz</button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>Select content to start</div>
                    )}
                </div >

                {/* ... (Sidebars) ... */}
                {/* Right Sidebar (Notes) - Only for video */}
                {
                    currentContent?.type === 'video' && (
                        <div style={{ width: '320px', background: 'white', borderLeft: '1px solid var(--border)', display: 'flex', flexDirection: 'column' }}>
                            {/* ... (Notes content) ... */}
                            <div style={{ padding: '20px', borderBottom: '1px solid var(--border)', fontWeight: '500', color: 'var(--text-main)' }}>Notes</div>
                            <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
                                {notes.length === 0 && <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', marginTop: '40px' }}>No notes yet.</p>}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                    {notes.sort((a, b) => a.timestamp - b.timestamp).map(note => (
                                        <div key={note.id} style={{ background: 'var(--bg-main)', padding: '16px', borderRadius: '12px', fontSize: '0.9rem', border: '1px solid var(--border)' }}>
                                            <div style={{ fontWeight: '600', color: 'var(--primary)', marginBottom: '6px', fontSize: '0.8rem' }}>{Math.floor(note.timestamp / 60)}:{(note.timestamp % 60).toString().padStart(2, '0')}</div>
                                            <div style={{ color: 'var(--text-main)' }}>{note.content}</div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div style={{ padding: '20px', borderTop: '1px solid var(--border)' }}>
                                <textarea
                                    className="input-field"
                                    style={{ marginBottom: '12px', height: '100px', resize: 'none', width: '100%', background: 'white' }}
                                    placeholder="Add a note..."
                                    value={newNote}
                                    onChange={(e) => setNewNote(e.target.value)}
                                />
                                <button onClick={handleAddNote} className="btn-primary" style={{ width: '100%' }}>Save Note</button>
                            </div>
                        </div>
                    )
                }

                {/* Course Content Sidebar */}
                <div style={{ width: '300px', background: 'white', borderLeft: '1px solid var(--border)', display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
                    {/* ... (Content List) ... */}
                    <div style={{ padding: '24px', borderBottom: '1px solid var(--border)' }}>
                        <h3 style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Content</h3>
                    </div>
                    {course.modules.map((module, idx) => (
                        <div key={module.id}>
                            <div style={{ padding: '16px 24px', fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                Module {idx + 1}: {module.title}
                            </div>
                            {module.videos.map(video => (
                                <div
                                    key={video.id}
                                    onClick={() => handleContentSelect('video', video)}
                                    style={{
                                        padding: '12px 24px',
                                        cursor: 'pointer',
                                        background: (currentContent?.type === 'video' && currentContent.data.id === video.id) ? '#f1f5f9' : 'transparent',
                                        borderLeft: (currentContent?.type === 'video' && currentContent.data.id === video.id) ? '2px solid var(--primary)' : '2px solid transparent',
                                        color: (currentContent?.type === 'video' && currentContent.data.id === video.id) ? 'var(--primary)' : 'var(--text-muted)',
                                        fontWeight: (currentContent?.type === 'video' && currentContent.data.id === video.id) ? '600' : '400',
                                        display: 'flex', alignItems: 'center', gap: '12px',
                                        transition: 'all 0.2s',
                                        fontSize: '0.9rem'
                                    }}
                                >
                                    <span style={{ opacity: 0.7 }}>▶</span>
                                    <span>{video.title}</span>
                                </div>
                            ))}
                            {module.quizzes.map(quiz => (
                                <div
                                    key={quiz.id}
                                    onClick={() => handleContentSelect('quiz', quiz)}
                                    style={{
                                        padding: '12px 24px',
                                        cursor: 'pointer',
                                        background: (currentContent?.type === 'quiz' && currentContent.data.id === quiz.id) ? '#f1f5f9' : 'transparent',
                                        borderLeft: (currentContent?.type === 'quiz' && currentContent.data.id === quiz.id) ? '2px solid var(--secondary)' : '2px solid transparent',
                                        color: (currentContent?.type === 'quiz' && currentContent.data.id === quiz.id) ? 'var(--secondary)' : 'var(--text-muted)',
                                        fontWeight: (currentContent?.type === 'quiz' && currentContent.data.id === quiz.id) ? '600' : '400',
                                        display: 'flex', alignItems: 'center', gap: '12px',
                                        transition: 'all 0.2s',
                                        fontSize: '0.9rem'
                                    }}
                                >
                                    <span style={{ opacity: 0.7 }}>?</span>
                                    <span>{quiz.title}</span>
                                </div>
                            ))}
                        </div>
                    ))}
                </div>
            </div>

            <ChatComponent videoId={currentContent?.type === 'video' ? currentContent.data.id : null} context={currentContent} />
        </div >
    );
};

export default CoursePlayer;
