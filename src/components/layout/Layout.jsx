import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { LogOut, User } from 'lucide-react';

export default function Layout() {
    const navigate = useNavigate();
    const location = useLocation();
    const token = localStorage.getItem('token');
    const userString = localStorage.getItem('user');
    const user = userString ? JSON.parse(userString) : null;

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const isAuthPage = ['/', '/login', '/register'].includes(location.pathname);

    return (
        <div className="min-h-screen bg-[#0A0D14] font-sans text-slate-100 flex flex-col">
            <header className="bg-slate-950/80 backdrop-blur-xl border-b border-white/5 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <Link className="font-extrabold text-xl tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-brand-blue to-brand-purple hover:opacity-80 transition-opacity" to="/">
                        HomeGuard
                    </Link>
                    <nav className="flex items-center gap-6">
                        {token ? (
                            <div className="flex items-center gap-4 sm:gap-6">
                                {user?.role === 'admin' && !isAuthPage && (
                                    <>
                                        <Link to="/admin" className="text-sm font-semibold text-slate-300 hover:text-white transition-colors">
                                            Dashboard
                                        </Link>
                                        <Link to="/admin/bookings" className="text-sm font-semibold text-slate-300 hover:text-white transition-colors">
                                            Bookings
                                        </Link>
                                        <Link to="/admin/users" className="text-sm font-semibold text-brand-blue hover:text-brand-blue-400 transition-colors">
                                            Manage Users
                                        </Link>
                                    </>
                                )}
                                {user?.role === 'owner' && !isAuthPage && (
                                    <>
                                        <Link to="/owner" className="text-sm font-semibold text-slate-300 hover:text-white transition-colors">
                                            Dashboard
                                        </Link>
                                        <Link to="/owner/bookings" className="text-sm font-semibold text-brand-purple-400 hover:text-brand-purple-300 transition-colors">
                                            My Bookings
                                        </Link>
                                    </>
                                )}
                                <Link to="/profile" className="flex items-center gap-2 border-l border-white/10 pl-4 ml-2 hover:bg-white/5 px-2 py-1 rounded-lg transition-colors group cursor-pointer">
                                    <User className="w-4 h-4 text-slate-400 group-hover:text-brand-purple-400" />
                                    <span className="capitalize text-slate-200 text-sm font-medium group-hover:text-white">{user?.role || 'User'}</span>
                                </Link>
                                <button
                                    onClick={handleLogout}
                                    className="flex items-center gap-2 text-sm font-semibold text-rose-400 hover:text-rose-300 transition-colors bg-rose-500/10 hover:bg-rose-500/20 px-3 py-1.5 rounded-lg border border-rose-500/20"
                                >
                                    <LogOut className="w-4 h-4" />
                                    Logout
                                </button>
                            </div>
                        ) : (
                            <Link to="/login" className="text-sm font-semibold text-brand-blue hover:text-brand-blue-400 transition-colors">
                                Sign In
                            </Link>
                        )}
                    </nav>
                </div>
            </header>
            <main className="flex-1">
                <Outlet />
            </main>
        </div>
    );
}
