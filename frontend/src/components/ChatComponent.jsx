import { useState, useRef, useEffect } from 'react';
import { Send, X, MessageSquare, Sparkles, Bot, User } from 'lucide-react';
import api from '../services/api';

const ChatComponent = ({ videoId, context }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { id: 1, text: "Hi! I'm your AI Study Companion. Ask me anything about this video!", sender: 'ai' }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isOpen]);

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMsg = { id: Date.now(), text: input, sender: 'user' };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setLoading(true);

        try {
            const response = await api.post('ai/chat/', {
                message: userMsg.text,
                context: { videoId, ...context }
            });

            const aiMsg = { id: Date.now() + 1, text: response.data.text, sender: 'ai' };
            setMessages(prev => [...prev, aiMsg]);
        } catch (error) {
            console.error("AI Chat failed", error);
            setMessages(prev => [...prev, { id: Date.now() + 1, text: "Sorry, I'm having trouble connecting right now. Please try again.", sender: 'ai', isError: true }]);
        } finally {
            setLoading(false);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <div style={{ position: 'fixed', bottom: '24px', right: '24px', zIndex: 1000, display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
            {/* Chat Window */}
            {isOpen && (
                <div className="animate-scale-in" style={{
                    width: '380px',
                    height: '500px',
                    background: 'white',
                    borderRadius: '16px',
                    boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
                    border: '1px solid var(--border)',
                    display: 'flex',
                    flexDirection: 'column',
                    marginBottom: '16px',
                    overflow: 'hidden'
                }}>
                    {/* Header */}
                    <div style={{
                        padding: '16px 20px',
                        background: 'linear-gradient(135deg, var(--primary) 0%, #7c3aed 100%)',
                        color: 'white',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div style={{ background: 'rgba(255,255,255,0.2)', padding: '6px', borderRadius: '8px' }}>
                                <Sparkles size={18} color="white" />
                            </div>
                            <div>
                                <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: '600' }}>AI Tutor</h3>
                                <p style={{ margin: 0, fontSize: '0.75rem', opacity: 0.9 }}>Always here to help</p>
                            </div>
                        </div>
                        <button onClick={() => setIsOpen(false)} style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer', padding: '4px' }}>
                            <X size={20} />
                        </button>
                    </div>

                    {/* Messages */}
                    <div style={{ flex: 1, padding: '20px', overflowY: 'auto', background: 'var(--bg-main)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        {messages.map(msg => (
                            <div key={msg.id} style={{
                                display: 'flex',
                                alignItems: 'flex-start',
                                gap: '10px',
                                flexDirection: msg.sender === 'user' ? 'row-reverse' : 'row'
                            }}>
                                <div style={{
                                    width: '32px', height: '32px', borderRadius: '50%',
                                    background: msg.sender === 'user' ? 'var(--text-main)' : 'white',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    border: msg.sender === 'ai' ? '1px solid var(--border)' : 'none',
                                    flexShrink: 0
                                }}>
                                    {msg.sender === 'user' ? <User size={16} color="white" /> : <Bot size={18} color="var(--primary)" />}
                                </div>
                                <div style={{
                                    maxWidth: '80%',
                                    padding: '12px 16px',
                                    borderRadius: '16px',
                                    borderTopRightRadius: msg.sender === 'user' ? '4px' : '16px',
                                    borderTopLeftRadius: msg.sender === 'ai' ? '4px' : '16px',
                                    background: msg.sender === 'user' ? 'var(--primary)' : 'white',
                                    color: msg.sender === 'user' ? 'white' : 'var(--text-main)',
                                    border: msg.sender === 'ai' ? '1px solid var(--border)' : 'none',
                                    boxShadow: msg.sender === 'ai' ? '0 1px 2px rgba(0,0,0,0.05)' : 'none',
                                    fontSize: '0.95rem',
                                    lineHeight: '1.5',
                                    whiteSpace: 'pre-wrap'
                                }}>
                                    {msg.text}
                                </div>
                            </div>
                        ))}
                        {loading && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'white', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Bot size={18} color="var(--primary)" />
                                </div>
                                <div style={{ background: 'white', padding: '12px 16px', borderRadius: '16px', borderTopLeftRadius: '4px', border: '1px solid var(--border)', display: 'flex', gap: '4px' }}>
                                    <div className="animate-bounce" style={{ width: '6px', height: '6px', background: 'var(--text-muted)', borderRadius: '50%' }}></div>
                                    <div className="animate-bounce delay-100" style={{ width: '6px', height: '6px', background: 'var(--text-muted)', borderRadius: '50%' }}></div>
                                    <div className="animate-bounce delay-200" style={{ width: '6px', height: '6px', background: 'var(--text-muted)', borderRadius: '50%' }}></div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input */}
                    <div style={{ padding: '16px', background: 'white', borderTop: '1px solid var(--border)' }}>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            background: 'var(--bg-main)',
                            borderRadius: '12px',
                            border: '1px solid var(--border)',
                            padding: '4px 4px 4px 16px',
                            transition: 'all 0.2s',
                        }}>
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={handleKeyPress}
                                placeholder="Ask a question..."
                                disabled={loading}
                                style={{
                                    flex: 1,
                                    background: 'transparent',
                                    border: 'none',
                                    outline: 'none',
                                    fontSize: '0.95rem',
                                    color: 'var(--text-main)',
                                    padding: '8px 0'
                                }}
                            />
                            <button
                                onClick={handleSend}
                                disabled={!input.trim() || loading}
                                style={{
                                    width: '36px',
                                    height: '36px',
                                    borderRadius: '8px',
                                    background: input.trim() ? 'var(--primary)' : 'var(--text-muted)',
                                    border: 'none',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    cursor: input.trim() ? 'pointer' : 'default',
                                    transition: 'all 0.2s'
                                }}
                            >
                                <Send size={16} color="white" />
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Toggle Button */}
            {!isOpen && (
                <button
                    onClick={() => setIsOpen(true)}
                    className="animate-bounce-subtle"
                    style={{
                        width: '60px',
                        height: '60px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, var(--primary) 0%, #7c3aed 100%)',
                        border: 'none',
                        boxShadow: '0 4px 12px rgba(79, 70, 229, 0.4)',
                        color: 'white',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'transform 0.2s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                >
                    <MessageSquare size={28} />
                    <div style={{ position: 'absolute', top: '0', right: '0', width: '16px', height: '16px', background: '#22c55e', borderRadius: '50%', border: '2px solid white' }}></div>
                </button>
            )}
        </div>
    );
};

export default ChatComponent;
