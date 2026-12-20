import React, { useEffect, useState, useRef, useCallback } from 'react';
import { FaBars, FaBell, FaSearch, FaLock, FaCheck, FaTrash, FaCheckDouble } from 'react-icons/fa';
import { useDispatch, useSelector } from 'react-redux';
import { jwtDecode } from 'jwt-decode';
import { fetchUserById, signoutUser, updateUser } from '../../Redux/User/userSlice';
import { useNavigate } from 'react-router-dom';
import { LuLogOut, LuSettings } from "react-icons/lu";
import logoImage from '../../Profile/components/Orders/paymentlogo.png';
import axiosInstance from '../../axiosConfig';
import { connectSocket, disconnectSocket, getSocket } from '../../socket';

const Navbar = ({ toggleSidebar, isSidebarOpen }) => {
  const [isHovering, setIsHovering] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifLoading, setNotifLoading] = useState(false);
  const notifRef = useRef(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentUser } = useSelector((state) => state.user);

  const handleLogoClick = () => navigate('/admin');

  useEffect(() => {
    const token = localStorage.getItem('authToken');
    if (token) {
      try {
        const decodedToken = jwtDecode(token);
        const userId = decodedToken.id;
        const userRole = decodedToken.role;
        if (userRole !== 'ADMIN') {
          navigate('/forbidden');
        } else {
          dispatch(fetchUserById(userId));
        }
      } catch (error) {
        console.error('Invalid token:', error);
        localStorage.removeItem('authToken');
        navigate('/login');
      }
    } else {
      navigate('/login');
    }
  }, [dispatch, navigate]);

  // Fetch notifications from API
  const fetchNotifications = useCallback(async () => {
    try {
      setNotifLoading(true);
      const response = await axiosInstance.get('/notifications');
      if (response.data.status) {
        setNotifications(response.data.data || []);
        setUnreadCount(response.data.unreadCount || 0);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setNotifLoading(false);
    }
  }, []);

  // Initialize Socket.IO and listen for real-time notifications
  useEffect(() => {
    const token = localStorage.getItem('authToken');
    if (!token) return;

    try {
      const decodedToken = jwtDecode(token);
      if (decodedToken.role !== 'ADMIN') return;
    } catch {
      return;
    }

    // Fetch initial notifications
    fetchNotifications();

    // Connect socket and join admin room
    const socket = connectSocket();

    socket.on('connect', () => {
      socket.emit('joinAdmin');
    });

    // If already connected, join immediately
    if (socket.connected) {
      socket.emit('joinAdmin');
    }

    // Listen for real-time notifications
    socket.on('newNotification', (notification) => {
      setNotifications((prev) => [notification, ...prev].slice(0, 50));
      setUnreadCount((prev) => prev + 1);

      // Play notification sound (optional browser notification)
      try {
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification(notification.title, {
            body: notification.message,
            icon: '/favicon.ico',
          });
        }
      } catch (e) {
        // Ignore if not supported
      }
    });

    return () => {
      socket.off('newNotification');
    };
  }, [fetchNotifications]);

  // Request browser notification permission
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // Close notification panel when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setIsNotificationOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleImageUpload = async (event) => {
    const file = event.target.files[0];
    if (file) {
      const formData = new FormData();
      formData.append('profileImage', file);
      try {
        if (currentUser) {
          await dispatch(updateUser({ id: currentUser._id, userData: formData }));
        }
      } catch (error) {
        console.error('Failed to update user:', error);
      }
    }
    setIsEditing(false);
  };

  const handleLogout = async () => {
    try {
      disconnectSocket();
      await dispatch(signoutUser()).unwrap();
      navigate("/");
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const markAsRead = async (id) => {
    try {
      await axiosInstance.put(`/notifications/read/${id}`);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  };

  const markAllRead = async () => {
    try {
      await axiosInstance.put('/notifications/readAll');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  const deleteNotif = async (id) => {
    try {
      await axiosInstance.delete(`/notifications/${id}`);
      const removed = notifications.find((n) => n._id === id);
      setNotifications((prev) => prev.filter((n) => n._id !== id));
      if (removed && !removed.isRead) {
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }
    } catch (error) {
      console.error('Error deleting notification:', error);
    }
  };

  const getNotifIcon = (type) => {
    switch (type) {
      case 'ORDER_PLACED': return '🛒';
      case 'ORDER_CANCELLED': return '❌';
      case 'ORDER_STATUS_UPDATED': return '📦';
      case 'NEW_USER': return '👤';
      case 'LOW_STOCK': return '⚠️';
      default: return '🔔';
    }
  };

  const getNotifColor = (type) => {
    switch (type) {
      case 'ORDER_PLACED': return 'bg-green-100 text-green-700';
      case 'ORDER_CANCELLED': return 'bg-red-100 text-red-700';
      case 'ORDER_STATUS_UPDATED': return 'bg-blue-100 text-blue-700';
      case 'NEW_USER': return 'bg-purple-100 text-purple-700';
      case 'LOW_STOCK': return 'bg-yellow-100 text-yellow-700';
      default: return 'bg-orange-100 text-orange-700';
    }
  };

  const timeAgo = (dateStr) => {
    const now = new Date();
    const date = new Date(dateStr);
    const diff = Math.floor((now - date) / 1000);
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  const initials = currentUser
    ? `${currentUser.firstName?.[0] || ''}${currentUser.lastName?.[0] || ''}`.toUpperCase() || 'AD'
    : 'AD';

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-orange-100 shadow-sm">
      <div className="flex items-center justify-between h-16 px-4 lg:px-6">

        {/* Left: Hamburger + Brand */}
        <div className="flex items-center gap-4">
          <button
            onClick={toggleSidebar}
            className="p-2 rounded-lg text-slate-500 hover:bg-orange-50 hover:text-orange-600 transition-colors duration-200"
            aria-label="Toggle sidebar"
          >
            <FaBars className="text-lg" />
          </button>

          <div
            className="flex items-center gap-2 cursor-pointer"
            onClick={handleLogoClick}
          >
            <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-yellow-500 rounded-lg flex items-center justify-center shadow-sm">
              <span className="text-white font-black text-xs">RS</span>
            </div>
            <span className="hidden sm:block font-bold text-slate-700 text-lg">
              Retail<span className="text-orange-500">Setu</span>
            </span>
          </div>
        </div>

        {/* Center: Search bar */}
        <div className="hidden md:flex flex-1 max-w-md mx-6">
          <div className="relative w-full">
            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
            <input
              type="text"
              placeholder="Search anything..."
              className="w-full pl-9 pr-4 py-2 bg-orange-50 border border-orange-200 rounded-lg text-sm text-slate-600 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-300 focus:border-orange-400 transition-all"
            />
          </div>
        </div>

        {/* Right: Notifications + Profile */}
        <div className="flex items-center gap-2">

          {/* Notification Bell */}
          <div className="relative" ref={notifRef}>
            <button
              onClick={() => {
                setIsNotificationOpen(!isNotificationOpen);
                setIsDropdownOpen(false);
              }}
              className="relative p-2 rounded-lg text-slate-500 hover:bg-orange-50 hover:text-orange-600 transition-colors duration-200"
            >
              <FaBell className="text-lg" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] flex items-center justify-center bg-red-500 text-white text-[10px] font-bold rounded-full px-1 animate-pulse">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </button>

            {/* Notification Dropdown */}
            {isNotificationOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-orange-100 z-50 overflow-hidden"
                style={{ maxHeight: '500px' }}
              >
                {/* Header */}
                <div className="px-4 py-3 bg-gradient-to-r from-orange-500 to-yellow-500 flex items-center justify-between">
                  <div>
                    <h3 className="text-white font-bold text-sm">Notifications</h3>
                    <p className="text-white/70 text-xs">{unreadCount} unread</p>
                  </div>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllRead}
                      className="flex items-center gap-1 text-white/90 hover:text-white text-xs font-medium bg-white/20 hover:bg-white/30 px-2 py-1 rounded-lg transition-colors"
                    >
                      <FaCheckDouble className="text-[10px]" />
                      Mark all read
                    </button>
                  )}
                </div>

                {/* Notification List */}
                <div className="overflow-y-auto" style={{ maxHeight: '400px' }}>
                  {notifLoading ? (
                    <div className="flex items-center justify-center py-10">
                      <svg className="animate-spin h-6 w-6 text-orange-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                    </div>
                  ) : notifications.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-10 text-slate-400">
                      <FaBell className="text-3xl mb-2 text-slate-300" />
                      <p className="text-sm font-medium">No notifications yet</p>
                      <p className="text-xs text-slate-300 mt-1">You're all caught up!</p>
                    </div>
                  ) : (
                    notifications.map((notif) => (
                      <div
                        key={notif._id}
                        className={`px-4 py-3 border-b border-orange-50 hover:bg-orange-25 transition-colors group cursor-pointer ${!notif.isRead ? 'bg-orange-50/70' : 'bg-white'
                          }`}
                      >
                        <div className="flex items-start gap-3">
                          {/* Icon */}
                          <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 text-sm ${getNotifColor(notif.type)}`}>
                            {getNotifIcon(notif.type)}
                          </div>

                          {/* Content */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <p className={`text-sm leading-tight ${!notif.isRead ? 'font-semibold text-slate-800' : 'font-medium text-slate-600'}`}>
                                {notif.title}
                              </p>
                              {!notif.isRead && (
                                <span className="w-2 h-2 bg-orange-500 rounded-full flex-shrink-0 mt-1.5"></span>
                              )}
                            </div>
                            <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{notif.message}</p>
                            <div className="flex items-center justify-between mt-1.5">
                              <span className="text-[10px] text-slate-400">{timeAgo(notif.createdAt)}</span>
                              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                {!notif.isRead && (
                                  <button
                                    onClick={(e) => { e.stopPropagation(); markAsRead(notif._id); }}
                                    className="p-1 rounded text-slate-400 hover:text-green-500 hover:bg-green-50 transition-colors"
                                    title="Mark as read"
                                  >
                                    <FaCheck className="text-[10px]" />
                                  </button>
                                )}
                                <button
                                  onClick={(e) => { e.stopPropagation(); deleteNotif(notif._id); }}
                                  className="p-1 rounded text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                                  title="Delete"
                                >
                                  <FaTrash className="text-[10px]" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => { setIsDropdownOpen(!isDropdownOpen); setIsNotificationOpen(false); }}
              className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl hover:bg-orange-50 transition-colors duration-200"
            >
              {/* Avatar */}
              <div
                className="relative w-8 h-8 rounded-full overflow-hidden cursor-pointer ring-2 ring-orange-300"
                onMouseEnter={() => setIsHovering(true)}
                onMouseLeave={() => setIsHovering(false)}
                onClick={(e) => { e.stopPropagation(); setIsEditing(true); }}
              >
                {currentUser?.profileImage ? (
                  <img
                    src={currentUser.profileImage}
                    alt="Avatar"
                    className="w-full h-full object-cover"
                    crossOrigin="anonymous"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-orange-500 to-yellow-500 flex items-center justify-center">
                    <span className="text-white text-xs font-bold">{initials}</span>
                  </div>
                )}
                {isHovering && (
                  <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center">
                    <span className="text-white text-xs font-medium">Edit</span>
                  </div>
                )}
              </div>

              {/* Name */}
              <div className="hidden sm:block text-left">
                <p className="text-sm font-semibold text-slate-700 leading-none">
                  {currentUser ? `${currentUser.firstName || currentUser.userName || 'Admin'}` : 'Admin'}
                </p>
                <p className="text-xs text-orange-500 mt-0.5">Administrator</p>
              </div>

              {/* Chevron */}
              <svg className={`w-4 h-4 text-slate-400 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {/* Dropdown Menu */}
            {isDropdownOpen && (
              <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-lg border border-orange-100 py-1 z-50">
                <div className="px-4 py-3 border-b border-orange-50">
                  <p className="text-sm font-semibold text-slate-700">
                    {currentUser?.firstName || currentUser?.userName || 'Admin'}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">{currentUser?.email || 'admin@retailsetu.com'}</p>
                </div>
                <button
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-600 hover:bg-orange-50 hover:text-orange-600 transition-colors"
                  onClick={() => { setIsEditing(true); setIsDropdownOpen(false); }}
                >
                  <LuSettings className="text-base" />
                  Edit Profile Photo
                </button>
                <button
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-600 hover:bg-orange-50 hover:text-orange-600 transition-colors"
                  onClick={() => { navigate('/admin/settings'); setIsDropdownOpen(false); }}
                >
                  <FaLock className="text-base" />
                  Change Password
                </button>
                <div className="border-t border-orange-50 mt-1">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors"
                  >
                    <LuLogOut className="text-base" />
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Hidden file input for profile image upload */}
      {isEditing && (
        <input
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          className="hidden"
          id="profile-upload"
          autoFocus
          onBlur={() => setIsEditing(false)}
        />
      )}

      {/* Click outside to close dropdown */}
      {isDropdownOpen && (
        <div className="fixed inset-0 z-40" onClick={() => setIsDropdownOpen(false)} />
      )}
    </header>
  );
};

export default Navbar;
