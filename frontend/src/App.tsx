import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import BoardView from './pages/BoardView';
import Spinner from './components/ui/Spinner';

/** Protected route wrapper — redirects to login if unauthenticated */
function ProtectedRoute() {
    const { token, user, isLoading, loadUser } = useAuthStore();

    useEffect(() => {
        if (token && !user) loadUser();
    }, [token, user, loadUser]);

    if (!token) return <Navigate to="/login" replace />;
    if (isLoading || !user) return <Spinner />;
    return <Outlet />;
}

/** Public route wrapper — redirects to dashboard if already authenticated */
function PublicRoute() {
    const { token } = useAuthStore();
    if (token) return <Navigate to="/" replace />;
    return <Outlet />;
}

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                {/* Public routes */}
                <Route element={<PublicRoute />}>
                    <Route path="/login" element={<Login />} />
                    <Route path="/signup" element={<Signup />} />
                </Route>

                {/* Protected routes */}
                <Route element={<ProtectedRoute />}>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/board/:id" element={<BoardView />} />
                </Route>

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    );
}
