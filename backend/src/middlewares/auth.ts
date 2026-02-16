import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { APP_CONFIG } from '../config/constants';
import { AuthRequest } from '../types';

/** JWT authentication middleware — extracts user from Bearer token */
export const authenticate = (req: AuthRequest, res: Response, next: NextFunction): void => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json({ success: false, error: 'Authentication required' });
        return;
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(token, APP_CONFIG.JWT_SECRET) as {
            id: string;
            email: string;
            name: string;
        };
        req.user = decoded;
        next();
    } catch {
        res.status(401).json({ success: false, error: 'Invalid or expired token' });
    }
};
