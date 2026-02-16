import { Request, Response, NextFunction } from 'express';

/** Custom application error with status code */
export class AppError extends Error {
    public statusCode: number;

    constructor(message: string, statusCode: number = 500) {
        super(message);
        this.statusCode = statusCode;
        this.name = 'AppError';
    }
}

/** Centralized error handler — catches all unhandled errors */
export const errorHandler = (
    err: Error | AppError,
    _req: Request,
    res: Response,
    _next: NextFunction
): void => {
    console.error(`[Error] ${err.message}`, err.stack);

    if (err instanceof AppError) {
        res.status(err.statusCode).json({
            success: false,
            error: err.message,
        });
        return;
    }

    // Prisma known request errors
    if (err.name === 'PrismaClientKnownRequestError') {
        res.status(400).json({
            success: false,
            error: 'Database operation failed',
        });
        return;
    }

    res.status(500).json({
        success: false,
        error: 'Internal server error',
    });
};
