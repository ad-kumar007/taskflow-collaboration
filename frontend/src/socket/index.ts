import { io, Socket } from 'socket.io-client';
import { SOCKET_URL } from '../lib/constants';

let socket: Socket | null = null;

/** Connect to Socket.io server with JWT auth */
export function connectSocket(token: string): Socket {
    if (socket?.connected) return socket;

    socket = io(SOCKET_URL, {
        auth: { token },
        transports: ['websocket', 'polling'],
    });

    socket.on('connect', () => {
        console.log('[Socket] Connected:', socket?.id);
    });

    socket.on('connect_error', (err) => {
        console.error('[Socket] Connection error:', err.message);
    });

    socket.on('disconnect', (reason) => {
        console.log('[Socket] Disconnected:', reason);
    });

    return socket;
}

/** Disconnect from Socket.io */
export function disconnectSocket() {
    if (socket) {
        socket.disconnect();
        socket = null;
    }
}

/** Get the current socket instance */
export function getSocket(): Socket | null {
    return socket;
}

/** Join a board room */
export function joinBoard(boardId: string) {
    socket?.emit('join_board', { boardId });
}

/** Leave a board room */
export function leaveBoard(boardId: string) {
    socket?.emit('leave_board', { boardId });
}
