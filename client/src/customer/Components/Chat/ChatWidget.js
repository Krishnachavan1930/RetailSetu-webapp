import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import axiosInstance from '../../../axiosConfig';
import { connectSocket, getSocket } from '../../../socket';

const ChatWidget = () => {
    const { t } = useTranslation();
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const [inputText, setInputText] = useState('');
    const [chatId, setChatId] = useState(null);
    const [loading, setLoading] = useState(false);
    const [sending, setSending] = useState(false);
    const [isTyping, setIsTyping] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);
    const typingTimeoutRef = useRef(null);

    const isAuthenticated = !!localStorage.getItem('authToken');

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Fetch existing chat
    const fetchChat = useCallback(async () => {
        if (!isAuthenticated) return;
        try {
            setLoading(true);
            const response = await axiosInstance.get('/chat');
            if (response.data.status) {
                const chat = response.data.data;
                setChatId(chat._id);
                setMessages(chat.messages || []);
            }
        } catch (error) {
            console.error('Error fetching chat:', error);
        } finally {
            setLoading(false);
        }
    }, [isAuthenticated]);

    // Initialize socket for chat
    useEffect(() => {
        if (!chatId || !isOpen) return;

        const socket = connectSocket();

        if (socket.connected) {
            socket.emit('joinChat', chatId);
        }
        socket.on('connect', () => {
            socket.emit('joinChat', chatId);
        });

        socket.on('newChatMessage', (data) => {
            if (data.chatId === chatId) {
                setMessages(prev => [...prev, data.message]);
                if (!isOpen) {
                    setUnreadCount(prev => prev + 1);
                }
            }
        });

        socket.on('userTyping', (data) => {
            if (data.chatId === chatId && data.sender === 'admin') {
                setIsTyping(true);
            }
        });

        socket.on('userStopTyping', (data) => {
            if (data.chatId === chatId && data.sender === 'admin') {
                setIsTyping(false);
            }
        });

        return () => {
            socket.off('newChatMessage');
            socket.off('userTyping');
            socket.off('userStopTyping');
        };
    }, [chatId, isOpen]);

    useEffect(() => {
        if (isOpen && isAuthenticated) {
            fetchChat();
            setUnreadCount(0);
        }
    }, [isOpen, isAuthenticated, fetchChat]);

    const handleSend = async () => {
        if (!inputText.trim() || sending) return;

        const text = inputText.trim();
        setInputText('');

        const tempMessage = {
            sender: 'customer',
            text,
            timestamp: new Date().toISOString(),
        };
        setMessages(prev => [...prev, tempMessage]);

        try {
            setSending(true);
            const response = await axiosInstance.post('/chat/message', { text });

            // Emit via socket
            const socket = getSocket();
            if (socket) {
                socket.emit('chatMessage', {
                    chatId: response.data.chatId || chatId,
                    message: tempMessage,
                });
            }

            if (!chatId && response.data.chatId) {
                setChatId(response.data.chatId);
            }
        } catch (error) {
            console.error('Error sending message:', error);
        } finally {
            setSending(false);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }

        // Typing indicator
        const socket = getSocket();
        if (socket && chatId) {
            socket.emit('typing', { chatId, sender: 'customer' });
            clearTimeout(typingTimeoutRef.current);
            typingTimeoutRef.current = setTimeout(() => {
                socket.emit('stopTyping', { chatId, sender: 'customer' });
            }, 1500);
        }
    };

    const formatTime = (timestamp) => {
        const date = new Date(timestamp);
        return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    };

    return (
        <>
            {/* Chat Window */}
            {isOpen && (
                <div style={{
                    position: 'fixed',
                    bottom: '90px',
                    right: '20px',
                    width: '380px',
                    maxWidth: 'calc(100vw - 40px)',
                    height: '520px',
                    maxHeight: 'calc(100vh - 120px)',
                    background: '#fff',
                    borderRadius: '20px',
                    boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                    zIndex: 10000,
                    animation: 'chatSlideUp 0.3s ease',
                }}>
                    {/* Header */}
                    <div style={{
                        background: 'linear-gradient(135deg, #f97316, #eab308)',
                        padding: '16px 20px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{
                                width: '40px',
                                height: '40px',
                                background: 'rgba(255,255,255,0.2)',
                                borderRadius: '12px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}>
                                <span style={{ fontSize: '20px' }}>💬</span>
                            </div>
                            <div>
                                <h3 style={{ color: '#fff', margin: 0, fontSize: '15px', fontWeight: '700' }}>
                                    {t('chat.title')}
                                </h3>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                    <span style={{
                                        width: '6px',
                                        height: '6px',
                                        background: '#4ade80',
                                        borderRadius: '50%',
                                        display: 'inline-block',
                                    }}></span>
                                    <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: '11px' }}>
                                        {t('chat.online')}
                                    </span>
                                </div>
                            </div>
                        </div>
                        <button
                            onClick={() => setIsOpen(false)}
                            style={{
                                background: 'rgba(255,255,255,0.2)',
                                border: 'none',
                                color: '#fff',
                                width: '30px',
                                height: '30px',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                fontSize: '16px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                        >
                            ✕
                        </button>
                    </div>

                    {/* Messages */}
                    <div style={{
                        flex: 1,
                        overflowY: 'auto',
                        padding: '16px',
                        background: '#fafaf9',
                    }}>
                        {!isAuthenticated ? (
                            <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                                <span style={{ fontSize: '40px', display: 'block', marginBottom: '12px' }}>🔒</span>
                                <p style={{ color: '#64748b', fontSize: '14px', margin: '0 0 16px' }}>
                                    Please log in to start a conversation
                                </p>
                                <a
                                    href="/login"
                                    style={{
                                        display: 'inline-block',
                                        background: 'linear-gradient(135deg, #f97316, #eab308)',
                                        color: '#fff',
                                        padding: '10px 24px',
                                        borderRadius: '10px',
                                        textDecoration: 'none',
                                        fontWeight: '600',
                                        fontSize: '13px',
                                    }}
                                >
                                    {t('auth.login')}
                                </a>
                            </div>
                        ) : loading ? (
                            <div style={{ textAlign: 'center', padding: '40px' }}>
                                <div style={{
                                    width: '28px',
                                    height: '28px',
                                    border: '3px solid #f1f5f9',
                                    borderTop: '3px solid #f97316',
                                    borderRadius: '50%',
                                    animation: 'spin 0.8s linear infinite',
                                    margin: '0 auto',
                                }}></div>
                            </div>
                        ) : (
                            <>
                                {messages.map((msg, idx) => (
                                    <div
                                        key={idx}
                                        style={{
                                            display: 'flex',
                                            justifyContent: msg.sender === 'customer' ? 'flex-end' : 'flex-start',
                                            marginBottom: '10px',
                                        }}
                                    >
                                        <div style={{
                                            maxWidth: '75%',
                                            padding: '10px 14px',
                                            borderRadius: msg.sender === 'customer'
                                                ? '14px 14px 4px 14px'
                                                : '14px 14px 14px 4px',
                                            background: msg.sender === 'customer'
                                                ? 'linear-gradient(135deg, #f97316, #ea580c)'
                                                : '#fff',
                                            color: msg.sender === 'customer' ? '#fff' : '#334155',
                                            boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                                            fontSize: '13px',
                                            lineHeight: '1.5',
                                        }}>
                                            <p style={{ margin: 0 }}>{msg.text}</p>
                                            <p style={{
                                                margin: '4px 0 0',
                                                fontSize: '10px',
                                                color: msg.sender === 'customer' ? 'rgba(255,255,255,0.6)' : '#94a3b8',
                                                textAlign: 'right',
                                            }}>
                                                {formatTime(msg.timestamp)}
                                            </p>
                                        </div>
                                    </div>
                                ))}

                                {/* Typing indicator */}
                                {isTyping && (
                                    <div style={{ display: 'flex', justifyContent: 'flex-start', marginBottom: '10px' }}>
                                        <div style={{
                                            background: '#fff',
                                            padding: '12px 18px',
                                            borderRadius: '14px 14px 14px 4px',
                                            boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                                            display: 'flex',
                                            gap: '4px',
                                            alignItems: 'center',
                                        }}>
                                            <span className="typing-dot" style={{ animationDelay: '0s' }}></span>
                                            <span className="typing-dot" style={{ animationDelay: '0.2s' }}></span>
                                            <span className="typing-dot" style={{ animationDelay: '0.4s' }}></span>
                                        </div>
                                    </div>
                                )}

                                <div ref={messagesEndRef} />
                            </>
                        )}
                    </div>

                    {/* Input Area */}
                    {isAuthenticated && (
                        <div style={{
                            padding: '12px 16px',
                            borderTop: '1px solid #f1f5f9',
                            background: '#fff',
                            display: 'flex',
                            gap: '8px',
                            alignItems: 'center',
                        }}>
                            <input
                                ref={inputRef}
                                type="text"
                                value={inputText}
                                onChange={(e) => setInputText(e.target.value)}
                                onKeyDown={handleKeyPress}
                                placeholder={t('chat.placeholder')}
                                style={{
                                    flex: 1,
                                    padding: '10px 14px',
                                    border: '1px solid #e2e8f0',
                                    borderRadius: '12px',
                                    outline: 'none',
                                    fontSize: '13px',
                                    color: '#334155',
                                    background: '#f8fafc',
                                    transition: 'border-color 0.2s',
                                }}
                                onFocus={(e) => { e.target.style.borderColor = '#f97316'; }}
                                onBlur={(e) => { e.target.style.borderColor = '#e2e8f0'; }}
                            />
                            <button
                                onClick={handleSend}
                                disabled={!inputText.trim() || sending}
                                style={{
                                    width: '40px',
                                    height: '40px',
                                    borderRadius: '12px',
                                    border: 'none',
                                    background: inputText.trim()
                                        ? 'linear-gradient(135deg, #f97316, #eab308)'
                                        : '#e2e8f0',
                                    color: inputText.trim() ? '#fff' : '#94a3b8',
                                    cursor: inputText.trim() ? 'pointer' : 'default',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    transition: 'all 0.2s',
                                    flexShrink: 0,
                                }}
                            >
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
                                </svg>
                            </button>
                        </div>
                    )}
                </div>
            )}

            {/* Floating Chat Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                style={{
                    position: 'fixed',
                    bottom: '20px',
                    right: '20px',
                    width: '60px',
                    height: '60px',
                    borderRadius: '18px',
                    border: 'none',
                    background: 'linear-gradient(135deg, #f97316, #eab308)',
                    color: '#fff',
                    cursor: 'pointer',
                    boxShadow: '0 8px 30px rgba(249, 115, 22, 0.4)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 9999,
                    transition: 'all 0.3s ease',
                    transform: isOpen ? 'rotate(0deg)' : 'rotate(0deg)',
                }}
                onMouseEnter={(e) => { e.target.style.transform = 'scale(1.1)'; e.target.style.boxShadow = '0 12px 40px rgba(249, 115, 22, 0.5)'; }}
                onMouseLeave={(e) => { e.target.style.transform = 'scale(1)'; e.target.style.boxShadow = '0 8px 30px rgba(249, 115, 22, 0.4)'; }}
            >
                {isOpen ? (
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <path d="M18 6L6 18M6 6l12 12" />
                    </svg>
                ) : (
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z" />
                    </svg>
                )}
                {/* Unread badge */}
                {unreadCount > 0 && !isOpen && (
                    <span style={{
                        position: 'absolute',
                        top: '-4px',
                        right: '-4px',
                        width: '20px',
                        height: '20px',
                        background: '#ef4444',
                        borderRadius: '50%',
                        color: '#fff',
                        fontSize: '11px',
                        fontWeight: '700',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        animation: 'pulse 2s infinite',
                    }}>
                        {unreadCount}
                    </span>
                )}
            </button>

            <style>{`
        @keyframes chatSlideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.15); }
        }
        .typing-dot {
          width: 6px;
          height: 6px;
          background: #94a3b8;
          border-radius: 50%;
          display: inline-block;
          animation: typingBounce 1.4s infinite ease-in-out;
        }
        @keyframes typingBounce {
          0%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-6px); }
        }
      `}</style>
        </>
    );
};

export default ChatWidget;
