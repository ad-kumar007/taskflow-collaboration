import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { Zap, ArrowRight } from 'lucide-react';

export default function Signup() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { signup, isLoading, error, clearError } = useAuthStore();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await signup(email, name, password);
            navigate('/');
        } catch {
            // Error is handled in store
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden">
            <div className="absolute top-1/4 -right-32 w-96 h-96 bg-brand-600/20 rounded-full blur-3xl" />
            <div className="absolute bottom-1/4 -left-32 w-96 h-96 bg-violet-600/20 rounded-full blur-3xl" />

            <div className="w-full max-w-md animate-slide-up">
                <div className="text-center mb-8">
                    <div className="inline-flex items-center gap-3 mb-4">
                        <div className="p-3 bg-brand-600 rounded-2xl shadow-lg shadow-brand-600/25">
                            <Zap className="w-8 h-8 text-white" />
                        </div>
                    </div>
                    <h1 className="text-3xl font-bold gradient-text mb-2">Create account</h1>
                    <p className="text-surface-400">Start collaborating with your team</p>
                </div>

                <div className="glass rounded-2xl p-8">
                    <form onSubmit={handleSubmit} className="space-y-5">
                        {error && (
                            <div className="px-4 py-3 bg-red-600/10 border border-red-600/20 rounded-lg text-sm text-red-400">
                                {error}
                            </div>
                        )}

                        <Input
                            label="Full Name"
                            type="text"
                            placeholder="Alice Johnson"
                            value={name}
                            onChange={(e) => { setName(e.target.value); clearError(); }}
                            required
                            minLength={2}
                        />

                        <Input
                            label="Email"
                            type="email"
                            placeholder="alice@example.com"
                            value={email}
                            onChange={(e) => { setEmail(e.target.value); clearError(); }}
                            required
                        />

                        <Input
                            label="Password"
                            type="password"
                            placeholder="Min. 6 characters"
                            value={password}
                            onChange={(e) => { setPassword(e.target.value); clearError(); }}
                            required
                            minLength={6}
                        />

                        <Button type="submit" isLoading={isLoading} className="w-full">
                            Create account <ArrowRight className="w-4 h-4" />
                        </Button>
                    </form>

                    <div className="mt-6 text-center">
                        <p className="text-sm text-surface-400">
                            Already have an account?{' '}
                            <Link to="/login" className="text-brand-400 hover:text-brand-300 font-medium">
                                Sign in
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
