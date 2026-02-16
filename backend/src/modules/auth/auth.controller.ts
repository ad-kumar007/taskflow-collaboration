import { Request, Response, NextFunction } from 'express';
import { AuthService } from './auth.service';
import { AuthRequest } from '../../types';

export class AuthController {
    static async signup(req: Request, res: Response, next: NextFunction) {
        try {
            const { email, name, password } = req.body;
            const result = await AuthService.signup(email, name, password);
            res.status(201).json({ success: true, data: result });
        } catch (error) {
            next(error);
        }
    }

    static async login(req: Request, res: Response, next: NextFunction) {
        try {
            const { email, password } = req.body;
            const result = await AuthService.login(email, password);
            res.json({ success: true, data: result });
        } catch (error) {
            next(error);
        }
    }

    static async me(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const user = await AuthService.getProfile(req.user!.id);
            res.json({ success: true, data: user });
        } catch (error) {
            next(error);
        }
    }
}
