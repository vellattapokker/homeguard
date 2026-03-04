import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "../../components/common/Card";
import Button from "../../components/common/Button";
import { ShieldCheck, User, Users, ArrowLeft, Trash2, Mail, Phone, Loader2, Search, Filter, Shield, MoreVertical } from "lucide-react";
import { admin } from "../../lib/api";

export default function UserManagement() {
    const navigate = useNavigate();
    const [users, setUsers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [activeTab, setActiveTab] = useState("all");
    const [updatingId, setUpdatingId] = useState(null);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        setIsLoading(true);
        try {
            const res = await admin.getAllUsers();
            setUsers(res.data);
        } catch (error) {
            console.error("Failed to fetch users:", error);
        } finally {
            setIsLoading(false);
        }
    };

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

    const handleUpdateRole = async (id, newRole) => {
        setUpdatingId(id);
        try {
            await admin.updateUserRole(id, newRole);
            setUsers(prev => prev.map(user =>
                user.id === id ? { ...user, role: newRole } : user
            ));
        } catch (error) {
            console.error("Failed to update role:", error);
            alert(error.response?.data?.error || "Failed to update role.");
        } finally {
            setUpdatingId(null);
        }
    };

    const filteredUsers = users.filter(user => {
        const matchesSearch =
            user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.role.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesTab = activeTab === "all" || user.role === activeTab;

        return matchesSearch && matchesTab;
    });

    const tabs = [
        { id: "all", label: "All Users", icon: Users },
        { id: "owner", label: "Owners", icon: User },
        { id: "inspector", label: "Inspectors", icon: ShieldCheck },
        { id: "admin", label: "Admins", icon: Shield },
    ];

    if (isLoading && users.length === 0) {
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
                            Manage access, roles, and accounts across the platform.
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

                {/* Role Tabs */}
                <div className="flex flex-wrap gap-2 mb-8 bg-slate-900/40 p-1.5 rounded-2xl border border-white/5 w-fit">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${activeTab === tab.id
                                    ? "bg-brand-blue text-white shadow-lg shadow-brand-blue/20"
                                    : "text-slate-400 hover:text-white hover:bg-white/5"
                                }`}
                        >
                            <tab.icon className="w-4 h-4" />
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Users List */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredUsers.map(user => (
                        <div key={user.id} className="bg-slate-900/40 backdrop-blur-xl border border-white/5 rounded-2xl p-6 relative group hover:border-white/10 transition-all duration-300 flex flex-col">

                            <div className="flex justify-between items-start mb-6">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-slate-700 to-slate-800 border border-white/5 flex items-center justify-center text-white font-bold text-lg shadow-inner ring-1 ring-white/10 shrink-0">
                                        {user.username.charAt(0).toUpperCase()}
                                    </div>
                                    <div className="min-w-0">
                                        <h3 className="text-lg font-bold text-white leading-tight truncate">{user.username}</h3>
                                        <div className="flex flex-wrap items-center gap-2 mt-1.5 font-bold uppercase tracking-widest text-[10px]">
                                            <span className={`px-2 py-0.5 rounded-lg ${user.role === 'admin' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                                                    user.role === 'inspector' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
                                                        'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                                                }`}>
                                                {user.role}
                                            </span>
                                            {user.role === 'inspector' && user.is_approved && (
                                                <span className="bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-lg border border-emerald-500/20 flex items-center">
                                                    <ShieldCheck className="w-3 h-3 mr-1" /> Approved
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div className="relative group/menu">
                                    <select
                                        className="opacity-0 absolute inset-0 w-full h-full cursor-pointer z-10"
                                        value={user.role}
                                        disabled={updatingId === user.id}
                                        onChange={(e) => handleUpdateRole(user.id, e.target.value)}
                                    >
                                        <option value="owner">Owner</option>
                                        <option value="inspector">Inspector</option>
                                        <option value="admin">Admin</option>
                                    </select>
                                    <div className="p-2 rounded-lg bg-white/5 border border-white/10 group-hover/menu:bg-white/10 transition-colors">
                                        {updatingId === user.id ? (
                                            <Loader2 className="w-4 h-4 animate-spin text-brand-blue" />
                                        ) : (
                                            <MoreVertical className="w-4 h-4 text-slate-400" />
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-3 mb-8 bg-black/20 rounded-2xl p-4 border border-white/[0.02] flex-1">
                                <div className="flex items-center gap-3 text-sm text-slate-400">
                                    <Mail className="w-4 h-4 text-slate-500 shrink-0" />
                                    <span className="truncate">{user.email}</span>
                                </div>
                                {user.phone && (
                                    <div className="flex items-center gap-3 text-sm text-slate-400">
                                        <Phone className="w-4 h-4 text-slate-500 shrink-0" />
                                        <span>{user.phone}</span>
                                    </div>
                                )}
                                <div className="flex items-center gap-3 text-sm text-slate-400">
                                    <Users className="w-4 h-4 text-slate-500 shrink-0" />
                                    <span>Joined {new Date(user.created_at).toLocaleDateString()}</span>
                                </div>
                            </div>

                            <div className="flex justify-end pt-4 border-t border-white/5">
                                <Button
                                    onClick={() => handleDeleteUser(user.id)}
                                    className="h-9 bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white border-none text-xs font-bold px-4 rounded-xl transition-all duration-300"
                                >
                                    <Trash2 className="w-3.5 h-3.5 mr-2" /> Remove User
                                </Button>
                            </div>
                        </div>
                    ))}

                    {filteredUsers.length === 0 && (
                        <div className="col-span-full py-16 text-center bg-slate-900/20 rounded-3xl border border-dashed border-white/5">
                            <Users className="w-12 h-12 text-slate-800 mx-auto mb-4" />
                            <h3 className="text-lg font-bold text-slate-300">No users found</h3>
                            <p className="text-slate-500 text-sm">Try matching another role or search term.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
