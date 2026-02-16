import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { LogOut, LayoutDashboard, Zap } from 'lucide-react';
import Avatar from '../ui/Avatar';

export default function Navbar() {
    const { user, logout } = useAuthStore();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="glass sticky top-0 z-40 border-b border-surface-700/50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-2 group">
                        <div className="p-2 bg-brand-600 rounded-lg group-hover:bg-brand-500 transition-colors">
                            <Zap className="w-5 h-5 text-white" />
                        </div>
                        <span className="text-xl font-bold gradient-text">TaskFlow</span>
                    </Link>

                    {/* Right side */}
                    <div className="flex items-center gap-4">
                        <Link
                            to="/"
                            className="flex items-center gap-2 px-3 py-2 text-sm text-surface-400
                hover:text-surface-200 rounded-lg hover:bg-surface-800 transition-all"
                        >
                            <LayoutDashboard className="w-4 h-4" />
                            <span className="hidden sm:inline">Dashboard</span>
                        </Link>

                        {user && (
                            <div className="flex items-center gap-3">
                                <Avatar name={user.name} size="sm" />
                                <span className="text-sm text-surface-300 hidden sm:inline">{user.name}</span>
                                <button
                                    onClick={handleLogout}
                                    className="p-2 text-surface-400 hover:text-red-400 rounded-lg
                    hover:bg-surface-800 transition-all"
                                    title="Logout"
                                >
                                    <LogOut className="w-4 h-4" />
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
}
