import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import Button from "../../components/common/Button";
import { ArrowLeft, Loader2, Sparkles, Clock, CheckCircle, AlertTriangle, UserPlus, Filter, Search } from "lucide-react";
import { admin } from "../../lib/api";

export default function AdminViewBookings() {
    const navigate = useNavigate();
    const [inspections, setInspections] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [filterStatus, setFilterStatus] = useState("all");
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [insRes] = await Promise.all([
                    admin.getRecentInspections(),
                ]);
                setInspections(insRes.data || []);
            } catch (err) {
                console.error("Failed to fetch bookings:", err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, []);


    const filteredInspections = inspections.filter(ins => {
        const matchesStatus = filterStatus === "all" || ins.status === filterStatus;
        const matchesSearch = ins.property.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (ins.owner_name && ins.owner_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (ins.inspector && ins.inspector.toLowerCase().includes(searchTerm.toLowerCase()));
        return matchesStatus && matchesSearch;
    });

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#0A0D14] flex flex-col items-center justify-center relative overflow-hidden">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-brand-blue/20 rounded-full blur-[100px]" />
                <Loader2 className="w-10 h-10 animate-spin text-brand-blue relative z-10" />
                <p className="text-slate-400 mt-4 text-sm font-medium tracking-wide animate-pulse relative z-10">Accessing Booking Registry...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0A0D14] text-slate-100 font-sans pb-20 relative overflow-hidden">
            {/* Ambient Base Glows */}
            <div className="absolute top-0 left-0 w-full h-[500px] overflow-hidden pointer-events-none">
                <div className="absolute -top-[50%] left-[20%] w-[50%] h-[100%] bg-brand-blue/10 rounded-full blur-[120px] mix-blend-screen opacity-60" />
            </div>

            <div className="container mx-auto px-6 py-10 relative z-10 max-w-7xl">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12 border-b border-white/5 pb-8">
                    <div>
                        <Button
                            variant="ghost"
                            onClick={() => navigate('/admin')}
                            className="text-slate-400 hover:text-white mb-4 px-0 h-auto flex items-center gap-2"
                        >
                            <ArrowLeft className="w-4 h-4" /> Back to CommandDesk
                        </Button>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-blue/10 border border-brand-blue/20 text-brand-blue text-xs font-bold tracking-widest uppercase mb-4">
                            <Sparkles className="w-3.5 h-3.5" /> Registry
                        </div>
                        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-white via-slate-200 to-slate-400 mb-2 drop-shadow-sm">
                            Property Bookings
                        </h1>
                        <p className="text-slate-400 text-base font-medium">
                            Centralized oversight of all property inspections and schedules.
                        </p>
                    </div>
                </div>

                {/* Filters */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                    <div className="relative group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-brand-blue transition-colors" />
                        <input
                            type="text"
                            placeholder="Search property, owner, or inspector..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-slate-900/50 border border-white/10 rounded-xl pl-11 pr-4 py-3 text-sm text-white focus:outline-none focus:border-brand-blue/50 focus:ring-1 focus:ring-brand-blue/50 transition-all placeholder:text-slate-600"
                        />
                    </div>
                    <div className="relative group">
                        <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-brand-blue transition-colors" />
                        <select
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                            className="w-full bg-slate-900/50 border border-white/10 rounded-xl pl-11 pr-4 py-3 text-sm text-white focus:outline-none focus:border-brand-blue/50 focus:ring-1 focus:ring-brand-blue/50 transition-all appearance-none"
                        >
                            <option value="all">All Statuses</option>
                            <option value="scheduled">Scheduled</option>
                            <option value="review_pending">Review Pending</option>
                            <option value="approved">Approved</option>
                            <option value="completed">Completed</option>
                        </select>
                    </div>
                </div>

                {/* Table */}
                <div className="bg-slate-900/40 backdrop-blur-xl border border-white/5 rounded-3xl overflow-hidden shadow-2xl relative">
                    <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left whitespace-nowrap">
                            <thead className="text-xs uppercase bg-slate-950/50 text-slate-400 font-bold tracking-widest">
                                <tr>
                                    <th className="px-8 py-6">Property / ID</th>
                                    <th className="px-8 py-6">Owner</th>
                                    <th className="px-8 py-6">Inspector Allocation</th>
                                    <th className="px-8 py-6">Schedule</th>
                                    <th className="px-8 py-6">Status</th>
                                    <th className="px-8 py-6 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {filteredInspections.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="px-8 py-16 text-center">
                                            <div className="flex flex-col items-center gap-3">
                                                <AlertTriangle className="w-8 h-8 text-slate-700 opacity-50" />
                                                <p className="text-slate-500 font-medium">No bookings match the current criteria.</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredInspections.map((row) => (
                                        <tr key={row.id} className="hover:bg-brand-blue/[0.02] transition-colors group">
                                            <td className="px-8 py-5">
                                                <div className="font-bold text-slate-200 group-hover:text-white transition-colors">{row.property}</div>
                                                <div className="text-[10px] text-slate-500 mt-1 uppercase tracking-wider font-bold">INS-{row.id.toString().padStart(5, '0')}</div>
                                            </td>
                                            <td className="px-8 py-5">
                                                <div className="text-slate-300 font-medium">{row.owner_name || 'N/A'}</div>
                                            </td>
                                            <td className="px-8 py-5">
                                                {row.inspector ? (
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-indigo to-brand-purple flex items-center justify-center text-white font-bold text-xs ring-2 ring-slate-900 shrink-0">
                                                            {row.inspector.charAt(0)}
                                                        </div>
                                                        <span className="font-bold text-slate-300">{row.inspector}</span>
                                                    </div>
                                                ) : (
                                                    <div className="flex items-center gap-2">
                                                        <span className="inline-flex items-center px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-widest bg-amber-500/10 text-amber-500 border border-amber-500/20">
                                                            Needs Deployment
                                                        </span>
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-8 py-5">
                                                <div className="flex flex-col">
                                                    <span className="text-slate-300 font-bold">{new Date(row.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                                                    <span className="text-[10px] text-slate-500 uppercase tracking-widest">{new Date(row.date).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}</span>
                                                </div>
                                            </td>
                                            <td className="px-8 py-5">
                                                <div className={`inline-flex items-center px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-widest border
                                                    ${row.status === "approved" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" :
                                                        row.status === "review_pending" ? "bg-amber-500/10 text-amber-400 border-amber-500/20" :
                                                            row.status === "scheduled" ? "bg-blue-500/10 text-blue-400 border-blue-500/20" :
                                                                "bg-slate-500/10 text-slate-400 border-slate-500/20"
                                                    }`}>
                                                    {row.status.replace('_', ' ')}
                                                </div>
                                            </td>
                                            <td className="px-8 py-5 text-right">
                                                <Link to={`/admin/report/${row.id}`}>
                                                    <Button className="bg-white/5 hover:bg-brand-blue hover:text-white border border-white/10 text-slate-400 hover:border-brand-blue/30 transition-all duration-300 h-10 px-6 rounded-xl text-xs font-bold uppercase tracking-widest">
                                                        Deep View
                                                    </Button>
                                                </Link>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
