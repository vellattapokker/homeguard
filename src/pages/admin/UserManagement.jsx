import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "../../components/common/Card";
import Button from "../../components/common/Button";
import { ShieldCheck, User, Users, ArrowLeft, Trash2, Mail, Phone, Loader2, Search } from "lucide-react";
import { admin } from "../../lib/api";

export default function UserManagement() {
    const navigate = useNavigate();
    const [users, setUsers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const res = await admin.getAllUsers();
                setUsers(res.data);
            } catch (error) {
                console.error("Failed to fetch users:", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchUsers();
    }, []);

    const handleDeleteUser = async (id) => {
        if (!window.confirm("Are you sure you want to delete this user? This action cannot be undone.")) return;

        try {
            await admin.deleteUser(id);
            setUsers(prev => prev.filter(user => user.id !== id));
        } catch (error) {
            console.error("Failed to delete user:", error);
            alert("Could not delete user. They might be tied to existing properties or inspections.");
        }
    };

    const filteredUsers = users.filter(user =>
        user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.role.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#0A0D14] flex flex-col items-center justify-center relative overflow-hidden">
                <Loader2 className="w-10 h-10 animate-spin text-brand-blue relative z-10" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0A0D14] text-slate-100 font-sans pb-20">
            <div className="container mx-auto px-6 py-10 max-w-7xl relative z-10">

                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12 border-b border-white/5 pb-8">
                    <div>
                        <Button
                            variant="ghost"
                            onClick={() => navigate('/admin')}
                            className="text-slate-400 hover:text-white mb-4 px-0 h-auto flex items-center gap-2"
                        >
                            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
                        </Button>
                        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-white via-slate-200 to-slate-400 mb-2">
                            User Management
                        </h1>
                        <p className="text-slate-400 text-sm font-medium">
                            View, filter, and manage all accounts across the HomeGuard platform.
                        </p>
                    </div>

                    <div className="relative w-full md:w-72">
                        <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            placeholder="Search users..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full h-10 bg-slate-900/50 border border-white/10 rounded-xl pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-brand-blue/50 focus:ring-1 focus:ring-brand-blue/50 transition-all"
                        />
                    </div>
                </div>

                {/* Users List */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredUsers.map(user => (
                        <div key={user.id} className="bg-slate-900/40 backdrop-blur-xl border border-white/5 rounded-2xl p-6 relative group hover:border-white/10 transition-all duration-300">

                            <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-slate-700 to-slate-800 border border-white/5 flex items-center justify-center text-white font-bold text-lg shadow-inner">
                                        {user.username.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-white leading-tight">{user.username}</h3>
                                        <div className="flex items-center gap-2 mt-1">
                                            <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${user.role === 'admin' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                                                    user.role === 'inspector' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
                                                        'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                                                }`}>
                                                {user.role}
                                            </span>
                                            {user.role === 'inspector' && user.is_approved && (
                                                <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/20 flex items-center">
                                                    <ShieldCheck className="w-3 h-3 mr-1" /> Approved
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-3 mb-6 bg-black/20 rounded-xl p-4 border border-white/[0.02]">
                                <div className="flex items-center gap-3 text-sm text-slate-400">
                                    <Mail className="w-4 h-4 text-slate-500" />
                                    <span className="truncate">{user.email}</span>
                                </div>
                                {user.phone && (
                                    <div className="flex items-center gap-3 text-sm text-slate-400">
                                        <Phone className="w-4 h-4 text-slate-500" />
                                        <span>{user.phone}</span>
                                    </div>
                                )}
                                <div className="flex items-center gap-3 text-sm text-slate-400">
                                    <Users className="w-4 h-4 text-slate-500" />
                                    <span>Joined {new Date(user.created_at).toLocaleDateString()}</span>
                                </div>
                            </div>

                            <div className="flex justify-end border-t border-white/5 pt-4">
                                <Button
                                    onClick={() => handleDeleteUser(user.id)}
                                    className="h-8 bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white border-transparent text-xs font-semibold px-4 rounded-lg transition-all"
                                >
                                    <Trash2 className="w-3.5 h-3.5 mr-1.5" /> Remove
                                </Button>
                            </div>
                        </div>
                    ))}

                    {filteredUsers.length === 0 && (
                        <div className="col-span-full py-12 text-center text-slate-500">
                            No users found matching your search.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
