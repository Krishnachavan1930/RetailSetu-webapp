import { io } from 'socket.io-client';

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5454';

let socket = null;

export const connectSocket = () => {
    if (socket && socket.connected) return socket;

    socket = io(SOCKET_URL, {
        withCredentials: true,
        transports: ['websocket', 'polling'],
    });

    socket.on('connect', () => {
        console.log('🔌 Connected to socket server:', socket.id);
    });

    socket.on('disconnect', () => {
        console.log('❌ Disconnected from socket server');
    });

    socket.on('connect_error', (err) => {
        console.error('Socket connection error:', err.message);
    });

    return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
    if (socket) {
        socket.disconnect();
        socket = null;
    }
};

export default connectSocket;
