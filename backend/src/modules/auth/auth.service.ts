import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../../lib/prisma';
import { APP_CONFIG } from '../../config/constants';
import { AppError } from '../../middlewares/errorHandler';

export class AuthService {
    /** Register a new user and return JWT */
    static async signup(email: string, name: string, password: string) {
        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing) {
            throw new AppError('User with this email already exists', 409);
        }

        const hashedPassword = await bcrypt.hash(password, APP_CONFIG.BCRYPT_ROUNDS);
        const user = await prisma.user.create({
            data: { email, name, password: hashedPassword },
        });

        const token = this.generateToken(user.id, user.email, user.name);
        return {
            user: { id: user.id, email: user.email, name: user.name },
            token,
        };
    }

    /** Authenticate user and return JWT */
    static async login(email: string, password: string) {
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            throw new AppError('Invalid email or password', 401);
        }

        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) {
            throw new AppError('Invalid email or password', 401);
        }

        const token = this.generateToken(user.id, user.email, user.name);
        return {
            user: { id: user.id, email: user.email, name: user.name },
            token,
        };
    }

    /** Get user profile by id (excludes password) */
    static async getProfile(userId: string) {
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { id: true, email: true, name: true, createdAt: true },
        });
        if (!user) {
            throw new AppError('User not found', 404);
        }
        return user;
    }

    private static generateToken(id: string, email: string, name: string): string {
        return jwt.sign({ id, email, name }, APP_CONFIG.JWT_SECRET, {
            expiresIn: APP_CONFIG.JWT_EXPIRY,
        });
    }
}
