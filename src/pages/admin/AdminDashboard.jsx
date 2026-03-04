import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../../components/common/Card";
import Button from "../../components/common/Button";
import { Users, FileText, CheckCircle, AlertTriangle, Loader2, Sparkles, ArrowRight, LogOut, MapPin, Navigation, UserPlus, Bell, X, Clock } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { admin } from "../../lib/api";

export default function AdminDashboard() {
    const navigate = useNavigate();
    const [statsData, setStatsData] = useState(null);
    const [inspections, setInspections] = useState([]);
    const [pendingInspectors, setPendingInspectors] = useState([]);
    const [inspectorLocations, setInspectorLocations] = useState([]);
    const [approvedInspectors, setApprovedInspectors] = useState([]);
    const [notifications, setNotifications] = useState({ count: 0, items: [] });
    const [showNotifications, setShowNotifications] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [statsRes, inspectionsRes, inspectorsRes, locationsRes, approvedRes] = await Promise.all([
                    admin.getStats().catch(err => { console.error("Stats Error:", err); return { data: null }; }),
                    admin.getRecentInspections().catch(err => { console.error("Inspections Error:", err); return { data: [] }; }),
                    admin.getPendingInspectors().catch(err => { console.error("Inspectors Error:", err); return { data: [] }; }),
                    admin.getInspectorLocations().catch(err => { console.error("Locations Error:", err); return { data: [] }; }),
                    admin.getApprovedInspectors().catch(err => { console.error("Approved Inspectors Error:", err); return { data: [] }; })
                ]);

                console.log("Stats Response:", statsRes.data);
                console.log("Inspections Response:", inspectionsRes?.data);
                console.log("Pending Inspectors Response:", inspectorsRes?.data);

                setStatsData(statsRes.data);
                setInspections(inspectionsRes?.data || []);
                setPendingInspectors(inspectorsRes?.data || []);
                setInspectorLocations(locationsRes?.data || []);
                setApprovedInspectors(approvedRes?.data || []);
            } catch (error) {
                console.error("Failed to load dashboard data:", error);
            } finally {
                setIsLoading(false);
            }
        };

        const fetchNotifications = async () => {
            try {
                const res = await admin.getNotifications();
                setNotifications(res.data);
            } catch (error) {
                console.error("Failed to fetch notifications:", error);
            }
        };

        fetchDashboardData();
        fetchNotifications();

        // Poll for notifications every 30 seconds
        const interval = setInterval(fetchNotifications, 30000);
        return () => clearInterval(interval);
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const handleApproveInspector = async (id) => {
        try {
            await admin.approveInspector(id);
            setPendingInspectors(prev => prev.filter(inspector => inspector.id !== id));
        } catch (error) {
            console.error("Failed to approve inspector:", error);
        }
    };


    const stats = statsData ? [
        { label: "Total Platform Users", value: statsData.totalUsers, icon: Users, color: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/20", glow: "shadow-[0_0_30px_-5px_rgba(59,130,246,0.3)]" },
        { label: "Pending Approvals", value: statsData.pendingReports, icon: FileText, color: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/20", glow: "shadow-[0_0_30px_-5px_rgba(245,158,11,0.3)]" },
        { label: "Passed Inspections", value: statsData.completedChecks, icon: CheckCircle, color: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20", glow: "shadow-[0_0_30px_-5px_rgba(16,185,129,0.3)]" },
        { label: "Critical Red Flags", value: statsData.redFlags, icon: AlertTriangle, color: "text-rose-400", bg: "bg-rose-500/10", border: "border-rose-500/20", glow: "shadow-[0_0_30px_-5px_rgba(244,63,94,0.3)]" },
    ] : [
        { label: "Total Platform Users", value: "-", icon: Users, color: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/20", glow: "" },
        { label: "Pending Approvals", value: "-", icon: FileText, color: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/20", glow: "" },
        { label: "Passed Inspections", value: "-", icon: CheckCircle, color: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20", glow: "" },
        { label: "Critical Red Flags", value: "-", icon: AlertTriangle, color: "text-rose-400", bg: "bg-rose-500/10", border: "border-rose-500/20", glow: "" },
    ];

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#0A0D14] flex flex-col items-center justify-center relative overflow-hidden">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-brand-blue/20 rounded-full blur-[100px]" />
                <Loader2 className="w-10 h-10 animate-spin text-brand-blue relative z-10" />
                <p className="text-slate-400 mt-4 text-sm font-medium tracking-wide animate-pulse relative z-10">Initializing CommandDesk...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0A0D14] text-slate-100 font-sans selection:bg-brand-blue/30 selection:text-brand-blue-50 relative overflow-hidden pb-20">
            {/* Ambient Base Glows */}
            <div className="absolute top-0 left-0 w-full h-[500px] overflow-hidden pointer-events-none">
                <div className="absolute -top-[50%] left-[20%] w-[50%] h-[100%] bg-brand-blue/10 rounded-full blur-[120px] mix-blend-screen opacity-60" />
                <div className="absolute top-[-20%] right-[-10%] w-[40%] h-[80%] bg-brand-purple/10 rounded-full blur-[100px] mix-blend-screen opacity-50" />
            </div>

            <div className="container mx-auto px-6 py-10 relative z-10 max-w-7xl">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12 border-b border-white/5 pb-8">
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-blue/10 border border-brand-blue/20 text-brand-blue text-xs font-bold tracking-widest uppercase mb-4">
                            <Sparkles className="w-3.5 h-3.5" /> Overlord System
                        </div>
                        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-white via-slate-200 to-slate-400 mb-2 drop-shadow-sm">
                            CommandDesk Admin
                        </h1>
                        <p className="text-slate-400 text-base font-medium">
                            Monitor property inspections and system analytics in real-time.
                        </p>
                    </div>

                    <div className="flex gap-3 mt-4 md:mt-0 items-center">
                        {/* Notification Bell */}
                        <div className="relative mr-2">
                            <button
                                onClick={() => setShowNotifications(!showNotifications)}
                                className={`p-3 rounded-xl border transition-all duration-300 relative group ${showNotifications ? 'bg-brand-blue/20 border-brand-blue/40 text-brand-blue' : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'}`}
                            >
                                <Bell className={`w-5 h-5 ${notifications.count > 0 ? 'animate-pulse text-amber-400' : ''}`} />
                                {notifications.count > 0 && (
                                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-slate-950">
                                        {notifications.count}
                                    </span>
                                )}
                            </button>

                            {/* Notifications Dropdown */}
                            {showNotifications && (
                                <div className="absolute right-0 mt-4 w-80 bg-slate-900/95 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl z-[100] overflow-hidden animate-in fade-in slide-in-from-top-5 duration-300">
                                    <div className="p-4 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
                                        <h3 className="font-bold text-sm tracking-wide uppercase text-slate-300">New Requests</h3>
                                        <button onClick={() => setShowNotifications(false)} className="text-slate-500 hover:text-slate-300 transition-colors">
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>
                                    <div className="max-h-[400px] overflow-y-auto divide-y divide-white/5">
                                        {notifications.items.length > 0 ? (
                                            notifications.items.map((item) => (
                                                <div
                                                    key={item.id}
                                                    onClick={() => {
                                                        navigate(`/admin/report/${item.id}`);
                                                        setShowNotifications(false);
                                                    }}
                                                    className="p-4 hover:bg-white/[0.03] transition-colors cursor-pointer group border-b border-white/[0.02] last:border-0"
                                                >
                                                    <div className="flex gap-3">
                                                        <div className="w-10 h-10 rounded-full bg-brand-blue/10 border border-brand-blue/20 flex items-center justify-center shrink-0 group-hover:bg-brand-blue/20 transition-colors">
                                                            <Clock className="w-5 h-5 text-brand-blue" />
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <div className="flex justify-between items-start mb-0.5">
                                                                <span className="font-bold text-slate-200 text-sm truncate group-hover:text-white transition-colors">{item.property}</span>
                                                            </div>
                                                            <p className="text-xs text-slate-400 line-clamp-1 mb-2">Requested by {item.owner_name}</p>
                                                            <div className="flex items-center gap-2">
                                                                <span className="text-[10px] font-bold text-brand-blue bg-brand-blue/10 px-2 py-0.5 rounded uppercase tracking-wider">New Booking Request</span>
                                                                <span className="text-[10px] text-slate-500">{new Date(item.created_at).toLocaleDateString()}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="p-8 text-center">
                                                <Sparkles className="w-8 h-8 text-slate-700 mx-auto mb-3 opacity-20" />
                                                <p className="text-slate-500 text-sm font-medium">All caught up! No pending requests.</p>
                                            </div>
                                        )}
                                    </div>
                                    {notifications.items.length > 0 && (
                                        <div className="p-3 bg-white/[0.02] border-t border-white/5 text-center">
                                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Awaiting Inspector Allocation</p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        <Button
                            onClick={() => navigate('/admin/users')}
                            className="h-11 bg-gradient-to-r from-brand-blue to-brand-indigo hover:from-brand-indigo hover:to-brand-purple text-white border-none shadow-[0_0_30px_-5px_rgba(59,130,246,0.3)] transition-all duration-300 rounded-xl px-6 font-bold group flex items-center gap-2"
                        >
                            Manage Users <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </Button>
                        <Button onClick={handleLogout} className="h-11 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 shadow-[0_0_30px_-5px_rgba(244,63,94,0.1)] transition-all duration-300 rounded-xl px-5 font-semibold group flex items-center gap-2">
                            <LogOut className="w-4 h-4" /> Logout
                        </Button>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                    {stats.map((stat, index) => (
                        <div key={index} className={`relative group overflow-hidden bg-slate-900/40 backdrop-blur-xl border ${stat.border} p-6 rounded-2xl hover:-translate-y-1 transition-all duration-500 ${stat.glow}`}>
                            {/* Inner ambient shine */}
                            <div className="absolute inset-0 bg-gradient-to-br from-white/[0.03] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                            <div className="flex justify-between items-start mb-4 relative z-10">
                                <div className={`p-3 rounded-xl ${stat.bg} ${stat.border} border ring-1 ring-white/5`}>
                                    <stat.icon className={`h-5 w-5 ${stat.color}`} />
                                </div>
                                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{index === 0 ? 'Live' : 'Last 30d'}</span>
                            </div>

                            <div className="space-y-1 relative z-10">
                                <h3 className="text-3xl font-black text-white tracking-tight">{stat.value}</h3>
                                <p className="text-sm font-medium text-slate-400">{stat.label}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Quick Actions */}
                <div className="mb-12">
                    <h2 className="text-sm font-bold text-slate-500 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-brand-blue" /> Quick Access
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div
                            onClick={() => navigate('/admin/users')}
                            className="group bg-slate-900/40 backdrop-blur-xl border border-white/5 p-6 rounded-3xl hover:border-brand-blue/30 cursor-pointer transition-all duration-500 relative overflow-hidden"
                        >
                            <div className="absolute top-0 right-0 w-32 h-32 bg-brand-blue/5 rounded-full blur-3xl -mr-10 -mt-10 group-hover:bg-brand-blue/10 transition-colors" />
                            <div className="flex items-center gap-5 mb-4 relative z-10">
                                <div className="w-12 h-12 rounded-2xl bg-brand-blue/10 border border-brand-blue/20 flex items-center justify-center text-brand-blue group-hover:scale-110 transition-transform duration-500">
                                    <Users className="w-6 h-6" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-white group-hover:text-brand-blue transition-colors">Manage Users</h3>
                                    <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">Control Access & Roles</p>
                                </div>
                            </div>
                            <p className="text-slate-400 text-sm leading-relaxed mb-6 group-hover:text-slate-300 transition-colors">
                                Add, remove, or change roles for all platform users including owners and inspectors.
                            </p>
                            <div className="flex items-center text-brand-blue text-xs font-bold uppercase tracking-widest gap-2">
                                Go to Management <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                            </div>
                        </div>

                        {/* Add other quick actions if needed, like Reports or Settings */}
                        <div
                            onClick={() => navigate('/admin/bookings')}
                            className="group bg-slate-900/40 backdrop-blur-xl border border-white/5 p-6 rounded-3xl hover:border-brand-purple/30 cursor-pointer transition-all duration-500 relative overflow-hidden"
                        >
                            <div className="absolute top-0 right-0 w-32 h-32 bg-brand-purple/5 rounded-full blur-3xl -mr-10 -mt-10 group-hover:bg-brand-purple/10 transition-colors" />
                            <div className="flex items-center gap-5 mb-4 relative z-10">
                                <div className="w-12 h-12 rounded-2xl bg-brand-purple/10 border border-brand-purple/20 flex items-center justify-center text-brand-purple group-hover:scale-110 transition-transform duration-500">
                                    <FileText className="w-6 h-6" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-white group-hover:text-brand-purple transition-colors">Inspection Logs</h3>
                                    <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">Review All Reports</p>
                                </div>
                            </div>
                            <p className="text-slate-400 text-sm leading-relaxed mb-6 group-hover:text-slate-300 transition-colors">
                                Comprehensive history of all property inspections and certification statuses.
                            </p>
                            <div className="flex items-center text-brand-purple text-xs font-bold uppercase tracking-widest gap-2">
                                View Records <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                            </div>
                        </div>
                    </div>
                </div>
                <div className="mb-12 bg-indigo-500/10 border border-indigo-500/20 rounded-3xl p-6 sm:p-8 backdrop-blur-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-[80px]" />
                    <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-6">
                        <div>
                            <h2 className="text-xl font-bold text-white mb-1 flex items-center gap-2">
                                <Sparkles className="w-5 h-5 text-indigo-400" /> Inspector Approval Queue
                            </h2>
                            <p className="text-indigo-200/60 text-sm">Review identity verification details for new inspector registrations.</p>
                        </div>
                        <div className="bg-indigo-500/20 border border-indigo-500/30 rounded-full px-4 py-1.5 text-indigo-300 text-sm font-bold">
                            {pendingInspectors.length} Pending
                        </div>
                    </div>

                    {pendingInspectors.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 relative z-10">
                            {pendingInspectors.map((inspector) => (
                                <div key={inspector.id} className="bg-slate-900/50 border border-indigo-500/20 rounded-2xl p-5 hover:border-indigo-400/40 transition-colors">
                                    <div className="flex items-start justify-between mb-4">
                                        <div>
                                            <h3 className="font-bold text-slate-200 text-lg">{inspector.username}</h3>
                                            <p className="text-sm text-slate-400">{inspector.email}</p>
                                        </div>
                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold tracking-tight shadow-md">
                                            {inspector.username.charAt(0)}
                                        </div>
                                    </div>
                                    <div className="mb-5 bg-black/20 rounded-lg p-3 border border-white/5">
                                        <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Aadhaar Verification</p>
                                        <p className="font-mono text-indigo-300 font-medium tracking-wide">{inspector.aadhaar_number}</p>
                                    </div>
                                    <div className="flex gap-2">
                                        <Button
                                            onClick={() => handleApproveInspector(inspector.id)}
                                            className="flex-1 bg-indigo-500 hover:bg-indigo-600 border-none text-white h-9 rounded-lg text-sm font-semibold shadow-[0_0_15px_-3px_rgba(99,102,241,0.4)]"
                                        >
                                            <CheckCircle className="w-4 h-4 mr-1.5" /> Approve
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="relative z-10 text-center py-8">
                            <CheckCircle className="w-10 h-10 text-indigo-500/30 mx-auto mb-3" />
                            <p className="text-indigo-200/40 text-sm font-medium">No pending inspector approvals at this time.</p>
                            <p className="text-indigo-200/25 text-xs mt-1">New inspector registrations will appear here for your review.</p>
                        </div>
                    )}
                </div>

                {/* Inspections Table Container */}
                <div className="bg-slate-900/40 backdrop-blur-xl border border-white/5 rounded-3xl overflow-hidden shadow-2xl relative">
                    {/* Subtle inner top highlight */}
                    <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

                    <div className="p-8 border-b border-white/5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div>
                            <h2 className="text-2xl font-bold text-white mb-1">Recent Inspections</h2>
                            <p className="text-slate-400 text-sm font-medium">Approve, reject, or review field inspector reports.</p>
                        </div>
                        <div className="flex gap-2">
                            <select className="bg-slate-950/50 border border-white/10 text-slate-300 text-sm rounded-lg px-4 py-2 focus:ring-1 focus:ring-brand-blue/50 outline-none">
                                <option>All Statuses</option>
                                <option>Review Pending</option>
                                <option>Approved</option>
                            </select>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left whitespace-nowrap">
                            <thead className="text-xs uppercase bg-slate-950/50 text-slate-400 font-bold tracking-wider">
                                <tr>
                                    <th scope="col" className="px-8 py-5">Property Details</th>
                                    <th scope="col" className="px-8 py-5">Assigned Inspector</th>
                                    <th scope="col" className="px-8 py-5">Date</th>
                                    <th scope="col" className="px-8 py-5">Current Status</th>
                                    <th scope="col" className="px-8 py-5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {inspections.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="px-8 py-12 text-center text-slate-500 font-medium">
                                            No recent inspections found in the registry.
                                        </td>
                                    </tr>
                                ) : (
                                    inspections.map((row) => (
                                        <tr key={row.id} className="hover:bg-brand-blue/[0.02] transition-colors group">
                                            <td className="px-8 py-5">
                                                <div className="font-semibold text-slate-200">{row.property}</div>
                                                <div className="text-xs text-slate-500 mt-0.5">ID: INS-{row.id.toString().padStart(4, '0')} &bull; Owner: {row.owner_name}</div>
                                            </td>
                                            <td className="px-8 py-5">
                                                {row.inspector ? (
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-indigo to-brand-purple flex items-center justify-center text-white font-bold text-xs ring-2 ring-slate-900 shrink-0">
                                                            {row.inspector.charAt(0)}
                                                        </div>
                                                        <span className="font-medium text-slate-300">{row.inspector}</span>
                                                    </div>
                                                ) : (
                                                    <div className="flex items-center gap-2">
                                                        <span className="inline-flex items-center px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider bg-amber-500/10 text-amber-500 border border-amber-500/20">
                                                            Pending Assignment
                                                        </span>
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-8 py-5 text-slate-400 font-medium">
                                                {new Date(row.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                            </td>
                                            <td className="px-8 py-5">
                                                <div className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wider
                                                    ${row.status === "approved" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" :
                                                        row.status === "review_pending" ? "bg-amber-500/10 text-amber-400 border border-amber-500/20 shadow-[0_0_15px_-3px_rgba(245,158,11,0.2)]" :
                                                            row.status === "scheduled" ? "bg-blue-500/10 text-blue-400 border border-blue-500/20" :
                                                                "bg-slate-500/10 text-slate-400 border border-slate-500/20"
                                                    }`}>
                                                    {row.status.replace('_', ' ')}
                                                </div>
                                            </td>
                                            <td className="px-8 py-5 text-right">
                                                <Link to={`/admin/report/${row.id}`}>
                                                    <Button className="bg-white/5 hover:bg-brand-blue hover:text-white border border-white/10 text-slate-300 transition-all duration-300 h-9 px-4 rounded-lg text-xs font-semibold">
                                                        View Data
                                                    </Button>
                                                </Link>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                    {/* Bottom fade for table */}
                    <div className="h-4 bg-gradient-to-t from-slate-900/40 to-transparent absolute bottom-0 left-0 w-full pointer-events-none" />
                </div>
            </div>

            {/* Inspector Live Locations */}
            <div className="bg-slate-900/40 backdrop-blur-xl border border-white/5 rounded-3xl overflow-hidden shadow-2xl relative">
                <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-500/20 to-transparent" />
                <div className="p-8 border-b border-white/5 flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20">
                        <Navigation className="w-5 h-5 text-cyan-400" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-white">Inspector Live Locations</h2>
                        <p className="text-slate-400 text-sm font-medium">Real-time GPS tracking of active inspectors</p>
                    </div>
                </div>
                <div className="p-6 md:p-8">
                    {inspectorLocations.length === 0 ? (
                        <div className="text-center py-8 text-slate-500 font-medium bg-white/[0.01] border border-dashed border-white/5 rounded-xl">
                            <MapPin className="w-8 h-8 mx-auto mb-2 opacity-50" />
                            No inspector locations available yet.
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {inspectorLocations.map((loc) => {
                                const updatedAt = new Date(loc.location_updated_at);
                                const minutesAgo = Math.floor((Date.now() - updatedAt) / 60000);
                                const isRecent = minutesAgo < 5;
                                return (
                                    <div key={loc.id} className="bg-white/[0.02] border border-white/5 rounded-2xl p-5 hover:bg-white/[0.04] transition-colors">
                                        <div className="flex items-center justify-between mb-3">
                                            <h4 className="font-bold text-white">{loc.username}</h4>
                                            <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${isRecent ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-slate-500/10 text-slate-400 border-slate-500/20'
                                                }`}>
                                                {isRecent ? '● Online' : `${minutesAgo}m ago`}
                                            </span>
                                        </div>
                                        <p className="text-slate-400 text-xs mb-1">{loc.email}</p>
                                        <div className="flex items-center gap-2 mt-3">
                                            <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                                            <span className="text-xs text-slate-300 font-mono">
                                                {Number(loc.last_latitude).toFixed(6)}, {Number(loc.last_longitude).toFixed(6)}
                                            </span>
                                            <a
                                                href={`https://www.google.com/maps?q=${loc.last_latitude},${loc.last_longitude}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="ml-auto text-xs font-semibold text-cyan-400 hover:text-cyan-300 transition-colors"
                                            >
                                                View ↗
                                            </a>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
