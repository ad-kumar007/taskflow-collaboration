import { AuthService } from '../modules/auth/auth.service';
import prisma from '../lib/prisma';

describe('Auth Service', () => {
    const testEmail = `test-${Date.now()}@example.com`;
    const testName = 'Test User';
    const testPassword = 'testpass123';

    afterAll(async () => {
        // Cleanup test user
        try {
            await prisma.user.deleteMany({ where: { email: testEmail } });
        } catch {
            /* ignore */
        }
        await prisma.$disconnect();
    });

    describe('signup', () => {
        it('should create a user and return a JWT token', async () => {
            const result = await AuthService.signup(testEmail, testName, testPassword);

            expect(result).toHaveProperty('user');
            expect(result).toHaveProperty('token');
            expect(result.user.email).toBe(testEmail);
            expect(result.user.name).toBe(testName);
            expect(typeof result.token).toBe('string');
            expect(result.token.length).toBeGreaterThan(0);
        });

        it('should reject duplicate email', async () => {
            await expect(
                AuthService.signup(testEmail, testName, testPassword)
            ).rejects.toThrow('User with this email already exists');
        });
    });

    describe('login', () => {
        it('should authenticate with valid credentials', async () => {
            const result = await AuthService.login(testEmail, testPassword);

            expect(result).toHaveProperty('token');
            expect(result.user.email).toBe(testEmail);
        });

        it('should reject invalid password', async () => {
            await expect(
                AuthService.login(testEmail, 'wrongpassword')
            ).rejects.toThrow('Invalid email or password');
        });

        it('should reject non-existent email', async () => {
            await expect(
                AuthService.login('nonexistent@example.com', testPassword)
            ).rejects.toThrow('Invalid email or password');
        });
    });

    describe('getProfile', () => {
        it('should return user profile without password', async () => {
            const { user } = await AuthService.login(testEmail, testPassword);
            const profile = await AuthService.getProfile(user.id);

            expect(profile).toHaveProperty('id');
            expect(profile).toHaveProperty('email');
            expect(profile).toHaveProperty('name');
            expect(profile).not.toHaveProperty('password');
        });

        it('should throw for non-existent user', async () => {
            await expect(
                AuthService.getProfile('non-existent-id')
            ).rejects.toThrow('User not found');
        });
    });
});
