import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../../components/common/Card";
import Button from "../../components/common/Button";
import { Plus, Home, Calendar, AlertTriangle, Sparkles, ArrowRight, Building, Clock, CheckCircle, Loader2, MessageCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { owner } from "../../lib/api";
import ChatWindow from "../../components/common/ChatWindow";

export default function OwnerDashboard() {
    const [statsData, setStatsData] = useState(null);
    const [recentActivity, setRecentActivity] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [activeChat, setActiveChat] = useState(null);

    const userString = localStorage.getItem('user');
    const user = userString ? JSON.parse(userString) : null;

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [statsRes, activityRes] = await Promise.all([
                    owner.getStats(),
                    owner.getRecentActivity()
                ]);

                setStatsData(statsRes.data);
                setRecentActivity(activityRes.data);
            } catch (error) {
                console.error("Failed to load dashboard data:", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    const stats = statsData ? [
        { label: "My Properties", value: statsData.properties, icon: Building, color: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/20", glow: "shadow-[0_0_30px_-5px_rgba(59,130,246,0.2)]" },
        { label: "Upcoming Checks", value: statsData.upcomingChecks, icon: Clock, color: "text-purple-400", bg: "bg-purple-500/10", border: "border-purple-500/20", glow: "shadow-[0_0_30px_-5px_rgba(168,85,247,0.2)]" },
        { label: "Issues Found", value: statsData.issuesFound, icon: AlertTriangle, color: "text-rose-400", bg: "bg-rose-500/10", border: "border-rose-500/20", glow: "shadow-[0_0_30px_-5px_rgba(244,63,94,0.2)]" },
    ] : [
        { label: "My Properties", value: "-", icon: Building, color: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/20", glow: "" },
        { label: "Upcoming Checks", value: "-", icon: Clock, color: "text-purple-400", bg: "bg-purple-500/10", border: "border-purple-500/20", glow: "" },
        { label: "Issues Found", value: "-", icon: AlertTriangle, color: "text-rose-400", bg: "bg-rose-500/10", border: "border-rose-500/20", glow: "" },
    ];

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#0A0D14] flex flex-col items-center justify-center relative overflow-hidden">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-brand-purple/20 rounded-full blur-[100px]" />
                <Loader2 className="w-10 h-10 animate-spin text-brand-purple relative z-10" />
                <p className="text-slate-400 mt-4 text-sm font-medium tracking-wide animate-pulse relative z-10">Loading Portfolio Data...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0A0D14] text-slate-100 font-sans selection:bg-brand-blue/30 selection:text-brand-blue-50 relative overflow-hidden pb-20">
            {/* Ambient Base Glows */}
            <div className="absolute top-0 left-0 w-full h-[500px] overflow-hidden pointer-events-none">
                <div className="absolute -top-[50%] right-[10%] w-[50%] h-[100%] bg-brand-blue/10 rounded-full blur-[120px] mix-blend-screen opacity-50" />
                <div className="absolute top-[10%] left-[-10%] w-[40%] h-[60%] bg-brand-purple/10 rounded-full blur-[100px] mix-blend-screen opacity-40" />
            </div>

            <div className="container mx-auto px-6 py-10 relative z-10 max-w-7xl">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12 border-b border-white/5 pb-8">
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-purple/10 border border-brand-purple/20 text-brand-purple-400 text-xs font-bold tracking-widest uppercase mb-4">
                            <Sparkles className="w-3.5 h-3.5" /> Client Portal
                        </div>
                        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-white via-slate-200 to-slate-400 mb-2 drop-shadow-sm">
                            Owner Dashboard
                        </h1>
                        <p className="text-slate-400 text-base font-medium">
                            Welcome back, {user?.username || 'Owner'}. Manage your portfolio and upcoming inspections.
                        </p>
                    </div>

                    <Link to="/owner/add-property">
                        <Button className="h-11 bg-gradient-to-r from-brand-blue to-brand-indigo hover:from-brand-indigo hover:to-brand-purple text-white border-none shadow-[0_0_30px_-5px_rgba(59,130,246,0.3)] transition-all duration-300 rounded-xl px-6 font-bold group flex items-center gap-2">
                            <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-500" /> Add Property
                        </Button>
                    </Link>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                    {stats.map((stat, index) => (
                        <div key={index} className={`relative group overflow-hidden bg-slate-900/40 backdrop-blur-xl border ${stat.border} p-6 rounded-2xl hover:-translate-y-1 transition-all duration-500 ${stat.glow}`}>
                            {/* Inner ambient shine */}
                            <div className="absolute inset-0 bg-gradient-to-br from-white/[0.03] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                            <div className="flex justify-between items-start mb-4 relative z-10">
                                <div className={`p-3 rounded-xl ${stat.bg} ${stat.border} border ring-1 ring-white/5`}>
                                    <stat.icon className={`h-5 w-5 ${stat.color}`} />
                                </div>
                            </div>

                            <div className="space-y-1 relative z-10">
                                <h3 className="text-3xl font-black text-white tracking-tight">{stat.value}</h3>
                                <p className="text-sm font-medium text-slate-400">{stat.label}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Two-Column Section */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Recent Activity */}
                    <div className="lg:col-span-2 bg-slate-900/40 backdrop-blur-xl border border-white/5 rounded-3xl overflow-hidden shadow-2xl relative">
                        {/* Subtle inner top highlight */}
                        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

                        <div className="p-8 border-b border-white/5">
                            <h2 className="text-2xl font-bold text-white mb-1">Recent Activity</h2>
                            <p className="text-slate-400 text-sm font-medium">Latest updates and scheduled jobs for your properties.</p>
                        </div>

                        <div className="p-6 md:p-8 space-y-4">
                            {recentActivity.length === 0 ? (
                                <div className="text-center py-8 text-slate-500 font-medium bg-white/[0.01] border border-dashed border-white/5 rounded-xl">
                                    No recent activity found for your portfolio.
                                </div>
                            ) : (
                                recentActivity.map((activity) => (
                                    <div key={activity.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-5 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-colors gap-4">
                                        <div className="flex items-start gap-4">
                                            <div className={`mt-1 p-2 rounded-xl ${activity.status === "completed" || activity.status === "approved" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-blue-500/10 text-blue-400 border border-blue-500/20"}`}>
                                                {activity.status === "completed" || activity.status === "approved" ? <CheckCircle className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-lg text-slate-100">{activity.property}</h4>
                                                <p className="text-sm text-slate-400 font-medium">{activity.type} &bull; <span className="text-slate-500">{new Date(activity.date).toLocaleDateString()}</span></p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider
                                                ${activity.status === "completed" || activity.status === "approved" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-[0_0_15px_-3px_rgba(16,185,129,0.2)]" :
                                                    activity.status === "review_pending" ? "bg-amber-500/10 text-amber-400 border border-amber-500/20 shadow-[0_0_15px_-3px_rgba(245,158,11,0.2)]" :
                                                        "bg-blue-500/10 text-blue-400 border border-blue-500/20 shadow-[0_0_15px_-3px_rgba(59,130,246,0.2)]"
                                                }`}>
                                                {activity.status.replace('_', ' ')}
                                            </span>
                                            {activity.inspector_id && (
                                                <button
                                                    onClick={() => setActiveChat({ id: activity.id, title: activity.property })}
                                                    className="p-2 rounded-xl bg-brand-blue/10 text-brand-blue border border-brand-blue/20 hover:bg-brand-blue/20 transition-all shadow-sm"
                                                    title="Chat with Inspector"
                                                >
                                                    <MessageCircle className="w-5 h-5" />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="bg-slate-900/40 backdrop-blur-xl border border-white/5 rounded-3xl overflow-hidden shadow-2xl relative h-max">
                        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

                        <div className="p-8 border-b border-white/5">
                            <h2 className="text-2xl font-bold text-white mb-1">Quick Actions</h2>
                            <p className="text-slate-400 text-sm font-medium">Manage your portfolio</p>
                        </div>

                        <div className="p-8 flex flex-col gap-4">
                            <Link to="/owner/add-property" className="w-full">
                                <Button className="w-full h-auto py-5 bg-white/5 hover:bg-brand-blue/20 text-slate-200 hover:text-white border border-white/10 hover:border-brand-blue/50 transition-all duration-300 rounded-2xl font-semibold flex flex-col items-center justify-center gap-3 group relative overflow-hidden">
                                    <div className="absolute top-0 right-0 w-24 h-24 bg-brand-blue/5 rounded-full blur-2xl -mr-8 -mt-8 group-hover:bg-brand-blue/10 transition-colors" />
                                    <div className="p-3 rounded-full bg-brand-blue/10 group-hover:bg-brand-blue/20 transition-colors relative z-10">
                                        <Plus className="h-6 w-6 text-brand-blue group-hover:rotate-90 transition-transform duration-500" />
                                    </div>
                                    <div className="text-center relative z-10">
                                        <div className="font-bold">Add Property</div>
                                        <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider mt-0.5">Register New Unit</p>
                                    </div>
                                </Button>
                            </Link>

                            <Link to="/owner/properties" className="w-full">
                                <Button className="w-full h-auto py-5 bg-white/5 hover:bg-slate-800/50 text-slate-200 hover:text-white border border-white/10 hover:border-white/20 transition-all duration-300 rounded-2xl font-semibold flex flex-col items-center justify-center gap-3 group">
                                    <div className="p-3 rounded-full bg-slate-800 group-hover:bg-slate-700 transition-colors">
                                        <Home className="h-6 w-6 text-slate-400 group-hover:text-white" />
                                    </div>
                                    <div className="text-center">
                                        <div className="font-bold">View Properties</div>
                                        <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider mt-0.5">Manage Portfolio</p>
                                    </div>
                                </Button>
                            </Link>

                            <Link to="/owner/schedule" className="w-full">
                                <Button className="w-full h-auto py-5 bg-white/5 hover:bg-brand-purple/20 text-slate-200 hover:text-white border border-white/10 hover:border-brand-purple/50 transition-all duration-300 rounded-2xl font-semibold flex flex-col items-center justify-center gap-3 group relative overflow-hidden">
                                    <div className="absolute top-0 right-0 w-24 h-24 bg-brand-purple/5 rounded-full blur-2xl -mr-8 -mt-8 group-hover:bg-brand-purple/10 transition-colors" />
                                    <div className="p-3 rounded-full bg-brand-purple/10 group-hover:bg-brand-purple/20 transition-colors relative z-10">
                                        <Calendar className="h-6 w-6 text-brand-purple-400" />
                                    </div>
                                    <div className="text-center relative z-10">
                                        <div className="font-bold">Schedule Check</div>
                                        <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider mt-0.5">Book Inspection</p>
                                    </div>
                                </Button>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            {activeChat && (
                <ChatWindow
                    inspectionId={activeChat.id}
                    title={activeChat.title}
                    onClose={() => setActiveChat(null)}
                />
            )}
        </div>
    );
}
