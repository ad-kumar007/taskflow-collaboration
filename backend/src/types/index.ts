import { Request } from 'express';

/** Extend Express Request to include authenticated user */
export interface AuthRequest extends Request {
    user?: {
        id: string;
        email: string;
        name: string;
    };
}

/** Standard API response shape */
export interface ApiResponse<T = unknown> {
    success: boolean;
    data?: T;
    message?: string;
    error?: string;
}

/** Paginated response */
export interface PaginatedResponse<T> {
    items: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}
