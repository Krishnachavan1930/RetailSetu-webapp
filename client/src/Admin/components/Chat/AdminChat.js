import React, { useState, useEffect, useRef, useCallback } from 'react';
import { FaComments, FaCircle, FaTimes, FaPaperPlane, FaSearch, FaUserCircle } from 'react-icons/fa';
import axiosInstance from '../../../axiosConfig';
import { connectSocket, getSocket } from '../../../socket';

const AdminChat = () => {
    const [chats, setChats] = useState([]);
    const [selectedChat, setSelectedChat] = useState(null);
    const [chatMessages, setChatMessages] = useState([]);
    const [replyText, setReplyText] = useState('');
    const [loading, setLoading] = useState(false);
    const [sending, setSending] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);
    const typingTimeoutRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [chatMessages]);

    // Fetch all chats
    const fetchChats = useCallback(async () => {
        try {
            setLoading(true);
            const response = await axiosInstance.get('/chat/admin/all');
            if (response.data.status) {
                setChats(response.data.data || []);
            }
        } catch (error) {
            console.error('Error fetching chats:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchChats();
    }, [fetchChats]);

    // Socket.IO for real-time updates
    useEffect(() => {
        const socket = connectSocket();

        socket.on('chatUpdate', (data) => {
            // Refresh chat list when a new message comes in
            fetchChats();

            // If the updated chat is currently selected, add the message
            if (selectedChat && data.chatId === selectedChat._id) {
                setChatMessages(prev => [...prev, data.message]);
            }
        });

        socket.on('newChatMessage', (data) => {
            if (selectedChat && data.chatId === selectedChat._id) {
                setChatMessages(prev => [...prev, data.message]);
            }
        });

        socket.on('userTyping', (data) => {
            if (selectedChat && data.chatId === selectedChat._id && data.sender === 'customer') {
                setIsTyping(true);
            }
        });

        socket.on('userStopTyping', (data) => {
            if (selectedChat && data.chatId === selectedChat._id && data.sender === 'customer') {
                setIsTyping(false);
            }
        });

        return () => {
            socket.off('chatUpdate');
            socket.off('newChatMessage');
            socket.off('userTyping');
            socket.off('userStopTyping');
        };
    }, [selectedChat, fetchChats]);

    // Select a chat
    const handleSelectChat = async (chat) => {
        try {
            const response = await axiosInstance.get(`/chat/admin/${chat._id}`);
            if (response.data.status) {
                setSelectedChat(response.data.data);
                setChatMessages(response.data.data.messages || []);

                // Join this chat room via socket
                const socket = getSocket();
                if (socket) {
                    socket.emit('joinChat', chat._id);
                }

                // Update read status in local state
                setChats(prev => prev.map(c => c._id === chat._id ? { ...c, adminRead: true } : c));
            }
        } catch (error) {
            console.error('Error fetching chat:', error);
        }
    };

    // Send reply
    const handleSendReply = async () => {
        if (!replyText.trim() || !selectedChat || sending) return;

        const text = replyText.trim();
        setReplyText('');

        const tempMessage = {
            sender: 'admin',
            text,
            timestamp: new Date().toISOString(),
        };

        setChatMessages(prev => [...prev, tempMessage]);

        try {
            setSending(true);
            await axiosInstance.post(`/chat/admin/reply/${selectedChat._id}`, { text });

            // Emit via socket
            const socket = getSocket();
            if (socket) {
                socket.emit('adminChatReply', {
                    chatId: selectedChat._id,
                    message: tempMessage,
                });
            }

            // Update last message in chat list
            setChats(prev => prev.map(c =>
                c._id === selectedChat._id
                    ? { ...c, lastMessage: text, lastMessageAt: new Date().toISOString() }
                    : c
            ));
        } catch (error) {
            console.error('Error sending reply:', error);
        } finally {
            setSending(false);
            inputRef.current?.focus();
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendReply();
        }

        const socket = getSocket();
        if (socket && selectedChat) {
            socket.emit('typing', { chatId: selectedChat._id, sender: 'admin' });
            clearTimeout(typingTimeoutRef.current);
            typingTimeoutRef.current = setTimeout(() => {
                socket.emit('stopTyping', { chatId: selectedChat._id, sender: 'admin' });
            }, 1500);
        }
    };

    const handleCloseChat = async (chatId) => {
        try {
            await axiosInstance.put(`/chat/admin/close/${chatId}`);
            setChats(prev => prev.map(c => c._id === chatId ? { ...c, status: 'closed' } : c));
            if (selectedChat?._id === chatId) {
                setSelectedChat(null);
                setChatMessages([]);
            }
        } catch (error) {
            console.error('Error closing chat:', error);
        }
    };

    const getChatUserName = (chat) => {
        if (!chat.user) return 'Unknown User';
        return `${chat.user.firstName || ''} ${chat.user.lastName || ''}`.trim() || chat.user.userName || chat.user.email || 'Unknown User';
    };

    const formatTime = (timestamp) => {
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now - date;

        if (diff < 60000) return 'Just now';
        if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
        if (diff < 86400000) return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
        return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    };

    const filteredChats = chats.filter(chat => {
        if (!searchTerm) return true;
        const name = getChatUserName(chat).toLowerCase();
        return name.includes(searchTerm.toLowerCase()) || chat.lastMessage?.toLowerCase().includes(searchTerm.toLowerCase());
    });

    const activeChats = filteredChats.filter(c => c.status === 'active');
    const closedChats = filteredChats.filter(c => c.status === 'closed');

    return (
        <div style={{
            display: 'flex',
            height: 'calc(100vh - 64px)',
            background: '#f8fafc',
            borderRadius: '16px',
            overflow: 'hidden',
            margin: '0',
        }}>
            {/* Sidebar - Chat List */}
            <div style={{
                width: '360px',
                minWidth: '320px',
                background: '#fff',
                borderRight: '1px solid #f1f5f9',
                display: 'flex',
                flexDirection: 'column',
            }}>
                {/* Header */}
                <div style={{
                    padding: '20px',
                    borderBottom: '1px solid #f1f5f9',
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <FaComments style={{ color: '#f97316', fontSize: '20px' }} />
                            <h2 style={{ margin: 0, fontSize: '18px', fontWeight: '700', color: '#1e293b' }}>Live Chats</h2>
                        </div>
                        <span style={{
                            background: '#fff7ed',
                            color: '#f97316',
                            padding: '2px 10px',
                            borderRadius: '20px',
                            fontSize: '12px',
                            fontWeight: '600',
                        }}>
                            {activeChats.length} active
                        </span>
                    </div>

                    {/* Search */}
                    <div style={{ position: 'relative' }}>
                        <FaSearch style={{
                            position: 'absolute',
                            left: '12px',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            color: '#94a3b8',
                            fontSize: '13px',
                        }} />
                        <input
                            type="text"
                            placeholder="Search conversations..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '9px 12px 9px 36px',
                                border: '1px solid #e2e8f0',
                                borderRadius: '10px',
                                fontSize: '13px',
                                outline: 'none',
                                background: '#f8fafc',
                                color: '#334155',
                                boxSizing: 'border-box',
                            }}
                        />
                    </div>
                </div>

                {/* Chat List */}
                <div style={{ flex: 1, overflowY: 'auto' }}>
                    {loading ? (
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
                    ) : activeChats.length === 0 && closedChats.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '40px 20px', color: '#94a3b8' }}>
                            <FaComments style={{ fontSize: '40px', color: '#e2e8f0', marginBottom: '12px' }} />
                            <p style={{ fontSize: '14px', fontWeight: '500' }}>No conversations yet</p>
                            <p style={{ fontSize: '12px' }}>Customer messages will appear here</p>
                        </div>
                    ) : (
                        <>
                            {activeChats.map((chat) => (
                                <div
                                    key={chat._id}
                                    onClick={() => handleSelectChat(chat)}
                                    style={{
                                        padding: '14px 20px',
                                        borderBottom: '1px solid #f8fafc',
                                        cursor: 'pointer',
                                        background: selectedChat?._id === chat._id ? '#fff7ed' : !chat.adminRead ? '#fffbeb' : '#fff',
                                        transition: 'background 0.15s',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '12px',
                                    }}
                                >
                                    {/* Avatar */}
                                    <div style={{
                                        width: '42px',
                                        height: '42px',
                                        borderRadius: '12px',
                                        background: 'linear-gradient(135deg, #f97316, #eab308)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        flexShrink: 0,
                                    }}>
                                        {chat.user?.profileImage ? (
                                            <img
                                                src={chat.user.profileImage}
                                                alt=""
                                                style={{ width: '100%', height: '100%', borderRadius: '12px', objectFit: 'cover' }}
                                                crossOrigin="anonymous"
                                            />
                                        ) : (
                                            <span style={{ color: '#fff', fontWeight: '700', fontSize: '14px' }}>
                                                {getChatUserName(chat).charAt(0).toUpperCase()}
                                            </span>
                                        )}
                                    </div>

                                    {/* Content */}
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                            <p style={{
                                                margin: 0,
                                                fontSize: '13px',
                                                fontWeight: !chat.adminRead ? '700' : '600',
                                                color: '#1e293b',
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis',
                                                whiteSpace: 'nowrap',
                                            }}>
                                                {getChatUserName(chat)}
                                            </p>
                                            <span style={{ fontSize: '10px', color: '#94a3b8', flexShrink: 0 }}>
                                                {formatTime(chat.lastMessageAt)}
                                            </span>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                                            <p style={{
                                                margin: 0,
                                                fontSize: '12px',
                                                color: !chat.adminRead ? '#1e293b' : '#94a3b8',
                                                fontWeight: !chat.adminRead ? '500' : '400',
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis',
                                                whiteSpace: 'nowrap',
                                                flex: 1,
                                            }}>
                                                {chat.lastMessage || 'No messages yet'}
                                            </p>
                                            {!chat.adminRead && (
                                                <FaCircle style={{ color: '#f97316', fontSize: '8px', flexShrink: 0 }} />
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}

                            {closedChats.length > 0 && (
                                <>
                                    <div style={{
                                        padding: '10px 20px',
                                        background: '#f8fafc',
                                        borderTop: '1px solid #e2e8f0',
                                        borderBottom: '1px solid #e2e8f0',
                                    }}>
                                        <p style={{ margin: 0, fontSize: '11px', color: '#94a3b8', fontWeight: '600', textTransform: 'uppercase' }}>
                                            Closed ({closedChats.length})
                                        </p>
                                    </div>
                                    {closedChats.slice(0, 5).map((chat) => (
                                        <div
                                            key={chat._id}
                                            onClick={() => handleSelectChat(chat)}
                                            style={{
                                                padding: '12px 20px',
                                                borderBottom: '1px solid #f8fafc',
                                                cursor: 'pointer',
                                                background: selectedChat?._id === chat._id ? '#f1f5f9' : '#fff',
                                                opacity: 0.7,
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '12px',
                                            }}
                                        >
                                            <FaUserCircle style={{ fontSize: '30px', color: '#e2e8f0' }} />
                                            <div style={{ flex: 1, minWidth: 0 }}>
                                                <p style={{ margin: 0, fontSize: '12px', fontWeight: '500', color: '#94a3b8' }}>
                                                    {getChatUserName(chat)}
                                                </p>
                                                <p style={{ margin: 0, fontSize: '11px', color: '#cbd5e1', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                    {chat.lastMessage}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </>
                            )}
                        </>
                    )}
                </div>
            </div>

            {/* Main Chat Area */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#f8fafc' }}>
                {!selectedChat ? (
                    <div style={{
                        flex: 1,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexDirection: 'column',
                        color: '#94a3b8',
                    }}>
                        <div style={{
                            width: '80px',
                            height: '80px',
                            background: '#f1f5f9',
                            borderRadius: '20px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginBottom: '16px',
                        }}>
                            <FaComments style={{ fontSize: '32px', color: '#e2e8f0' }} />
                        </div>
                        <p style={{ fontSize: '16px', fontWeight: '600', margin: '0 0 4px' }}>Select a conversation</p>
                        <p style={{ fontSize: '13px', margin: 0 }}>Choose a chat from the left to start replying</p>
                    </div>
                ) : (
                    <>
                        {/* Chat Header */}
                        <div style={{
                            padding: '14px 20px',
                            background: '#fff',
                            borderBottom: '1px solid #f1f5f9',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{
                                    width: '38px',
                                    height: '38px',
                                    borderRadius: '10px',
                                    background: 'linear-gradient(135deg, #f97316, #eab308)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}>
                                    <span style={{ color: '#fff', fontWeight: '700', fontSize: '14px' }}>
                                        {getChatUserName(selectedChat).charAt(0).toUpperCase()}
                                    </span>
                                </div>
                                <div>
                                    <p style={{ margin: 0, fontSize: '14px', fontWeight: '700', color: '#1e293b' }}>
                                        {getChatUserName(selectedChat)}
                                    </p>
                                    <p style={{ margin: 0, fontSize: '11px', color: '#94a3b8' }}>
                                        {selectedChat.user?.email || ''}
                                    </p>
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '8px' }}>
                                <span style={{
                                    padding: '4px 10px',
                                    borderRadius: '20px',
                                    fontSize: '11px',
                                    fontWeight: '600',
                                    background: selectedChat.status === 'active' ? '#f0fdf4' : '#fef2f2',
                                    color: selectedChat.status === 'active' ? '#16a34a' : '#dc2626',
                                }}>
                                    {selectedChat.status === 'active' ? '● Active' : '● Closed'}
                                </span>
                                {selectedChat.status === 'active' && (
                                    <button
                                        onClick={() => handleCloseChat(selectedChat._id)}
                                        style={{
                                            padding: '4px 12px',
                                            borderRadius: '8px',
                                            border: '1px solid #fecaca',
                                            background: '#fef2f2',
                                            color: '#dc2626',
                                            fontSize: '11px',
                                            fontWeight: '600',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '4px',
                                        }}
                                    >
                                        <FaTimes style={{ fontSize: '10px' }} />
                                        Close Chat
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Messages */}
                        <div style={{
                            flex: 1,
                            overflowY: 'auto',
                            padding: '20px',
                        }}>
                            {chatMessages.map((msg, idx) => (
                                <div
                                    key={idx}
                                    style={{
                                        display: 'flex',
                                        justifyContent: msg.sender === 'admin' ? 'flex-end' : 'flex-start',
                                        marginBottom: '12px',
                                    }}
                                >
                                    <div style={{
                                        maxWidth: '65%',
                                        padding: '10px 16px',
                                        borderRadius: msg.sender === 'admin'
                                            ? '14px 14px 4px 14px'
                                            : '14px 14px 14px 4px',
                                        background: msg.sender === 'admin'
                                            ? 'linear-gradient(135deg, #f97316, #ea580c)'
                                            : '#fff',
                                        color: msg.sender === 'admin' ? '#fff' : '#334155',
                                        boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                                        fontSize: '13px',
                                        lineHeight: '1.5',
                                    }}>
                                        <p style={{ margin: 0 }}>{msg.text}</p>
                                        <p style={{
                                            margin: '4px 0 0',
                                            fontSize: '10px',
                                            color: msg.sender === 'admin' ? 'rgba(255,255,255,0.6)' : '#94a3b8',
                                            textAlign: 'right',
                                        }}>
                                            {msg.sender === 'admin' ? 'You' : getChatUserName(selectedChat).split(' ')[0]} • {formatTime(msg.timestamp)}
                                        </p>
                                    </div>
                                </div>
                            ))}

                            {isTyping && (
                                <div style={{ display: 'flex', justifyContent: 'flex-start', marginBottom: '12px' }}>
                                    <div style={{
                                        background: '#fff',
                                        padding: '12px 18px',
                                        borderRadius: '14px 14px 14px 4px',
                                        boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                                        display: 'flex',
                                        gap: '4px',
                                        alignItems: 'center',
                                    }}>
                                        <span className="typing-dot-admin" style={{ animationDelay: '0s' }}></span>
                                        <span className="typing-dot-admin" style={{ animationDelay: '0.2s' }}></span>
                                        <span className="typing-dot-admin" style={{ animationDelay: '0.4s' }}></span>
                                    </div>
                                </div>
                            )}

                            <div ref={messagesEndRef} />
                        </div>

                        {/* Reply Input */}
                        {selectedChat.status === 'active' && (
                            <div style={{
                                padding: '14px 20px',
                                background: '#fff',
                                borderTop: '1px solid #f1f5f9',
                                display: 'flex',
                                gap: '10px',
                                alignItems: 'center',
                            }}>
                                <input
                                    ref={inputRef}
                                    type="text"
                                    value={replyText}
                                    onChange={(e) => setReplyText(e.target.value)}
                                    onKeyDown={handleKeyPress}
                                    placeholder="Type your reply..."
                                    style={{
                                        flex: 1,
                                        padding: '10px 16px',
                                        border: '1px solid #e2e8f0',
                                        borderRadius: '12px',
                                        fontSize: '13px',
                                        outline: 'none',
                                        background: '#f8fafc',
                                        color: '#334155',
                                    }}
                                    onFocus={(e) => { e.target.style.borderColor = '#f97316'; }}
                                    onBlur={(e) => { e.target.style.borderColor = '#e2e8f0'; }}
                                />
                                <button
                                    onClick={handleSendReply}
                                    disabled={!replyText.trim() || sending}
                                    style={{
                                        width: '42px',
                                        height: '42px',
                                        borderRadius: '12px',
                                        border: 'none',
                                        background: replyText.trim()
                                            ? 'linear-gradient(135deg, #f97316, #eab308)'
                                            : '#e2e8f0',
                                        color: replyText.trim() ? '#fff' : '#94a3b8',
                                        cursor: replyText.trim() ? 'pointer' : 'default',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        flexShrink: 0,
                                    }}
                                >
                                    <FaPaperPlane />
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>

            <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        .typing-dot-admin {
          width: 6px;
          height: 6px;
          background: #94a3b8;
          border-radius: 50%;
          display: inline-block;
          animation: typingBounceAdmin 1.4s infinite ease-in-out;
        }
        @keyframes typingBounceAdmin {
          0%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-6px); }
        }
      `}</style>
        </div>
    );
};

export default AdminChat;
