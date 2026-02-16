import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { APP_CONFIG, SOCKET_EVENTS } from '../config/constants';

let io: Server;

/** Initialize Socket.io with JWT authentication */
export function initializeSocket(httpServer: HttpServer) {
    io = new Server(httpServer, {
        cors: {
            origin: APP_CONFIG.CLIENT_URL,
            methods: ['GET', 'POST'],
            credentials: true,
        },
    });

    // JWT authentication middleware for Socket.io
    io.use((socket, next) => {
        const token = socket.handshake.auth.token;
        if (!token) {
            return next(new Error('Authentication required'));
        }
        try {
            const decoded = jwt.verify(token, APP_CONFIG.JWT_SECRET) as {
                id: string;
                email: string;
                name: string;
            };
            (socket as any).user = decoded;
            next();
        } catch {
            next(new Error('Invalid token'));
        }
    });

    io.on('connection', (socket: Socket) => {
        const user = (socket as any).user;
        console.log(`[Socket] User connected: ${user.name} (${user.id})`);

        // Join a board room
        socket.on(SOCKET_EVENTS.JOIN_BOARD, (data: { boardId: string }) => {
            const room = `board:${data.boardId}`;
            socket.join(room);
            console.log(`[Socket] ${user.name} joined room ${room}`);
        });

        // Leave a board room
        socket.on(SOCKET_EVENTS.LEAVE_BOARD, (data: { boardId: string }) => {
            const room = `board:${data.boardId}`;
            socket.leave(room);
            console.log(`[Socket] ${user.name} left room ${room}`);
        });

        socket.on('disconnect', () => {
            console.log(`[Socket] User disconnected: ${user.name}`);
        });
    });

    return io;
}

/** Emit event to all clients in a board room */
export function emitToBoard(boardId: string, event: string, data: any) {
    if (io) {
        io.to(`board:${boardId}`).emit(event, data);
    }
}

/** Get the Socket.io server instance */
export function getIO(): Server {
    return io;
}
