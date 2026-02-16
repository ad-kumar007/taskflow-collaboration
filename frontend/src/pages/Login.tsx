import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { Zap, ArrowRight } from 'lucide-react';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { login, isLoading, error, clearError } = useAuthStore();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await login(email, password);
            navigate('/');
        } catch {
            // Error is handled in store
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden">
            {/* Background effects */}
            <div className="absolute top-1/4 -left-32 w-96 h-96 bg-brand-600/20 rounded-full blur-3xl" />
            <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-violet-600/20 rounded-full blur-3xl" />

            <div className="w-full max-w-md animate-slide-up">
                {/* Logo */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center gap-3 mb-4">
                        <div className="p-3 bg-brand-600 rounded-2xl shadow-lg shadow-brand-600/25">
                            <Zap className="w-8 h-8 text-white" />
                        </div>
                    </div>
                    <h1 className="text-3xl font-bold gradient-text mb-2">Welcome back</h1>
                    <p className="text-surface-400">Sign in to continue to TaskFlow</p>
                </div>

                {/* Form */}
                <div className="glass rounded-2xl p-8">
                    <form onSubmit={handleSubmit} className="space-y-5">
                        {error && (
                            <div className="px-4 py-3 bg-red-600/10 border border-red-600/20 rounded-lg text-sm text-red-400">
                                {error}
                            </div>
                        )}

                        <Input
                            label="Email"
                            type="email"
                            placeholder="alice@demo.com"
                            value={email}
                            onChange={(e) => { setEmail(e.target.value); clearError(); }}
                            required
                        />

                        <Input
                            label="Password"
                            type="password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => { setPassword(e.target.value); clearError(); }}
                            required
                        />

                        <Button type="submit" isLoading={isLoading} className="w-full">
                            Sign in <ArrowRight className="w-4 h-4" />
                        </Button>
                    </form>

                    <div className="mt-6 text-center">
                        <p className="text-sm text-surface-400">
                            Don't have an account?{' '}
                            <Link to="/signup" className="text-brand-400 hover:text-brand-300 font-medium">
                                Sign up
                            </Link>
                        </p>
                    </div>

                    {/* Demo credentials */}
                    <div className="mt-6 p-4 bg-surface-800/50 rounded-xl border border-surface-700/50">
                        <p className="text-xs text-surface-500 font-medium uppercase tracking-wide mb-2">Demo Credentials</p>
                        <p className="text-sm text-surface-300 font-mono">alice@demo.com / password123</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
