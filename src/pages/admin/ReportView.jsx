import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Button from "../../components/common/Button";
import { ArrowLeft, MapPin, Calendar, CheckCircle, AlertTriangle, Loader2, FileText, Sparkles, UserPlus, Clock } from "lucide-react";
import { admin } from "../../lib/api";

export default function ReportView() {
    const navigate = useNavigate();
    const { id } = useParams();

    const [report, setReport] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isApproving, setIsApproving] = useState(false);
    const [isAssigning, setIsAssigning] = useState(false);
    const [approvedInspectors, setApprovedInspectors] = useState([]);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchReport = async () => {
            try {
                const res = await admin.getReportDetails(id);
                setReport(res.data);

                // If it's a booking without an inspector, fetch available inspectors
                if (!res.data.inspector_id) {
                    const inspectorsRes = await admin.getApprovedInspectors();
                    setApprovedInspectors(inspectorsRes.data || []);
                }
            } catch (err) {
                console.error("Failed to load report details:", err);
                setError("Failed to load the inspection details.");
            } finally {
                setIsLoading(false);
            }
        };
        fetchReport();
    }, [id]);

    const handleAssign = async (inspectorId) => {
        if (!inspectorId) return;
        setIsAssigning(true);
        try {
            await admin.assignInspector(id, parseInt(inspectorId));
            const inspector = approvedInspectors.find(i => i.id === parseInt(inspectorId));
            setReport(prev => ({
                ...prev,
                inspector_id: inspectorId,
                inspector_name: inspector?.username || 'Assigned'
            }));
        } catch (err) {
            console.error("Failed to assign inspector:", err);
            alert("Failed to assign inspector. Please try again.");
        } finally {
            setIsAssigning(false);
        }
    };

    const handleApprove = async () => {
        setIsApproving(true);
        try {
            await admin.approveReport(id);
            setReport(prev => ({ ...prev, status: 'approved' }));
        } catch (err) {
            console.error("Failed to approve report:", err);
            alert("Failed to approve the report. Please try again.");
        } finally {
            setIsApproving(false);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#0A0D14] flex flex-col items-center justify-center relative overflow-hidden">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-brand-blue/20 rounded-full blur-[100px]" />
                <Loader2 className="w-10 h-10 animate-spin text-brand-blue relative z-10" />
                <p className="text-slate-400 mt-4 text-sm font-medium tracking-wide animate-pulse relative z-10">Decrypting Field Report...</p>
            </div>
        );
    }

    if (error || !report) {
        return (
            <div className="min-h-screen bg-[#0A0D14] flex flex-col items-center justify-center p-8 text-center text-slate-100">
                <AlertTriangle className="w-12 h-12 text-rose-500 mb-4" />
                <p className="text-rose-400 font-medium text-lg mb-6">{error || "Report not found in the registry."}</p>
                <Button
                    className="bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-xl px-6"
                    onClick={() => navigate(-1)}
                >
                    Return to Dashboard
                </Button>
            </div>
        );
    }

    // Determine if this is a booking (owner-scheduled, no findings yet) vs actual inspection report
    const reportData = report.report_data || {};
    const isBookingOnly = reportData.packageType && !Object.values(reportData).some(v => Array.isArray(v));

    let totalItems = 0;
    let passedItems = 0;
    let criticalIssues = 0;
    const sections = [];

    if (!isBookingOnly) {
        Object.entries(reportData).forEach(([sectionName, items]) => {
            if (!Array.isArray(items)) return;
            const sectionStats = { passed: 0, total: items.length, critical: 0 };
            items.forEach(item => {
                totalItems++;
                if (item.status === 'pass') { passedItems++; sectionStats.passed++; }
                else if (item.status === 'critical') { criticalIssues++; sectionStats.critical++; }
            });
            sections.push({ name: sectionName, items, stats: sectionStats });
        });
    }

    const passRate = totalItems > 0 ? Math.round((passedItems / totalItems) * 100) : 0;

    const packageNames = { basic: 'Basic Check', deep: 'Deep Inspection' };

    // Simple internal component for the allocation UI to avoid repetition
    const InspectorAllocationPanel = () => (
        <div className="bg-slate-800/20 border border-white/10 rounded-2xl p-6 h-full shadow-xl">
            <div className="flex items-center gap-3 mb-6">
                <div className="p-2.5 rounded-xl bg-brand-blue/10 border border-brand-blue/20">
                    <UserPlus className="w-5 h-5 text-brand-blue" />
                </div>
                <h3 className="text-lg font-bold text-slate-100">Allocation</h3>
            </div>

            {report.inspector_name ? (
                <div className="space-y-4">
                    <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center gap-3">
                        <CheckCircle className="w-5 h-5 text-emerald-400" />
                        <div>
                            <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest">Active Unit</p>
                            <p className="text-slate-200 font-bold">{report.inspector_name}</p>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="space-y-6">
                    <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-center gap-3">
                        <Clock className="w-5 h-5 text-amber-400 animate-pulse" />
                        <div>
                            <p className="text-[10px] font-bold text-amber-400 uppercase tracking-widest">Pending</p>
                            <p className="text-slate-200 font-bold">Awaiting Unit</p>
                        </div>
                    </div>

                    <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 ml-1">Deploy Approved Inspector</label>
                        <div className="flex flex-col gap-3">
                            <select
                                disabled={isAssigning}
                                onChange={(e) => handleAssign(e.target.value)}
                                className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-brand-blue/40 focus:border-brand-blue outline-none transition-all appearance-none text-slate-200"
                                defaultValue=""
                            >
                                <option value="" disabled>Select Unit...</option>
                                {approvedInspectors.map(inspector => (
                                    <option key={inspector.id} value={inspector.id}>{inspector.username}</option>
                                ))}
                            </select>
                            {isAssigning && (
                                <div className="flex items-center justify-center gap-2 text-brand-blue py-2">
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    <span className="text-xs font-bold uppercase tracking-widest">Transmitting...</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );

    return (
        <div className="min-h-screen bg-[#0A0D14] text-slate-100 font-sans selection:bg-brand-blue/30 selection:text-brand-blue-50 relative overflow-hidden pb-32">
            {/* Ambient Base Glows */}
            <div className="absolute top-0 left-0 w-full h-[500px] overflow-hidden pointer-events-none">
                <div className="absolute -top-[50%] right-[10%] w-[60%] h-[100%] bg-brand-blue/10 rounded-full blur-[140px] mix-blend-screen opacity-50" />
            </div>

            <div className="container mx-auto px-4 md:px-8 py-10 relative z-10 max-w-5xl">
                {/* Header Actions */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mb-10 w-full">
                    <Button
                        onClick={() => navigate(-1)}
                        className="bg-white/5 hover:bg-white/10 border-white/10 text-slate-300 font-semibold px-4 rounded-xl flex items-center h-10 transition-colors"
                    >
                        <ArrowLeft className="mr-2 h-4 w-4" /> Go Back
                    </Button>
                    <div className="flex gap-3 w-full sm:w-auto">
                        {report.status !== 'approved' && !isBookingOnly && (
                            <Button
                                className="bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold border-none shadow-[0_0_30px_-5px_rgba(16,185,129,0.4)] flex-1 sm:flex-none h-10 rounded-xl justify-center transition-all duration-300 group hover:-translate-y-0.5"
                                onClick={handleApprove}
                                disabled={isApproving}
                                isLoading={isApproving}
                            >
                                {isApproving ? null : <CheckCircle className="mr-2 h-4 w-4 group-hover:scale-110 transition-transform" />}
                                {isApproving ? 'Authorizing...' : 'Approve Report'}
                            </Button>
                        )}
                    </div>
                </div>

                {/* Primary Report Card */}
                <div className="bg-slate-900/40 backdrop-blur-xl border border-white/5 rounded-3xl overflow-hidden shadow-2xl relative">
                    <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

                    {/* Report Hero */}
                    <div className="bg-gradient-to-br from-slate-950/80 to-slate-900/80 border-b border-white/5 p-8 md:p-10 relative overflow-hidden">
                        {/* Decorative watermark */}
                        <Sparkles className="absolute -bottom-10 -right-10 w-64 h-64 text-white/[0.02] rotate-12" />

                        <div className="flex flex-col md:flex-row justify-between items-start gap-8 relative z-10 w-full">
                            <div>
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800/50 border border-white/5 text-slate-300 text-xs font-bold tracking-widest uppercase mb-4">
                                    {isBookingOnly ? 'Booking Request' : 'Official Record'}
                                </div>
                                <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-white via-slate-200 to-slate-500 mb-4 drop-shadow-sm leading-tight">
                                    {isBookingOnly ? 'Inspection Booking' : 'Comprehensive Field Inspection'}
                                </h1>
                                <div className="text-slate-400 space-y-2.5">
                                    <p className="flex items-center font-medium bg-white/5 w-max px-3 py-1.5 rounded-lg border border-white/5"><MapPin className="h-4 w-4 mr-2.5 text-brand-blue" /> {report.property_title}, {report.property_address}</p>
                                    <p className="flex items-center font-medium px-1"><Calendar className="h-4 w-4 mr-2.5 text-brand-purple" /> {report.inspector_name ? (<>Evaluated by <span className="text-slate-200 mx-1">{report.inspector_name}</span> on </>) : (<>Requested by <span className="text-slate-200 mx-1">{report.owner_name || 'Owner'}</span> for </>)}{new Date(report.scheduled_date).toLocaleDateString()}</p>
                                </div>
                            </div>
                            <div className="text-left md:text-right shrink-0">
                                <div className={`inline-flex items-center px-4 py-1.5 rounded-xl border mb-3 capitalize font-bold text-sm tracking-wide shadow-lg
                                    ${report.status === 'approved' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 shadow-emerald-500/10' :
                                        report.status === 'review_pending' ? 'bg-amber-500/10 text-amber-400 border-amber-500/30 shadow-amber-500/10' :
                                            'bg-brand-blue/10 text-brand-blue border-brand-blue/30 shadow-brand-blue/10'}`}>
                                    {report.status === 'approved' && <CheckCircle className="w-4 h-4 mr-2" />}
                                    {report.status === 'review_pending' && <AlertTriangle className="w-4 h-4 mr-2" />}
                                    {report.status.replace('_', ' ')}
                                </div>
                                <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest">ID: INS-{report.id.toString().padStart(5, '0')}-{new Date(report.created_at).getFullYear()}</p>
                            </div>
                        </div>
                    </div>

                    <div className="p-8 md:p-10">
                        {isBookingOnly ? (
                            <div className="space-y-10">
                                <div className="flex flex-col lg:flex-row gap-8">
                                    <div className="flex-1 space-y-8">
                                        <div className="flex items-center gap-3 mb-2">
                                            <div className="p-2 rounded-xl bg-brand-purple/10 border border-brand-purple/20 ring-1 ring-white/5">
                                                <FileText className="h-5 w-5 text-brand-purple-400" />
                                            </div>
                                            <h3 className="text-2xl font-extrabold text-white tracking-tight">Booking Details</h3>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="relative overflow-hidden bg-brand-purple/[0.03] border border-brand-purple/10 p-6 rounded-2xl">
                                                <div className="absolute top-0 left-0 w-1 h-full bg-brand-purple/50" />
                                                <p className="text-xs font-bold uppercase tracking-widest text-brand-purple/70 mb-2">Package Selected</p>
                                                <p className="text-2xl font-black text-white">{packageNames[reportData.packageType] || reportData.packageType || 'Standard'}</p>
                                            </div>

                                            <div className="relative overflow-hidden bg-brand-blue/[0.03] border border-brand-blue/10 p-6 rounded-2xl">
                                                <div className="absolute top-0 left-0 w-1 h-full bg-brand-blue/50" />
                                                <p className="text-xs font-bold uppercase tracking-widest text-brand-blue/70 mb-2">Scheduled Date</p>
                                                <p className="text-xl font-black text-white">{new Date(report.scheduled_date).toLocaleDateString(undefined, { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' })}</p>
                                                <p className="text-sm text-slate-400 mt-1">{new Date(report.scheduled_date).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}</p>
                                            </div>
                                        </div>

                                        {reportData.accessInstructions && (
                                            <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-6">
                                                <p className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-3">Access Instructions</p>
                                                <p className="text-slate-300 leading-relaxed font-medium">{reportData.accessInstructions}</p>
                                            </div>
                                        )}
                                    </div>

                                    {/* Inspector Assignment Panel */}
                                    <div className="w-full lg:w-80 shrink-0">
                                        <InspectorAllocationPanel />
                                    </div>
                                </div>

                                <div className="p-8 border border-dashed border-brand-blue/20 rounded-2xl text-center bg-brand-blue/[0.02]">
                                    <Calendar className="w-8 h-8 text-brand-blue/30 mx-auto mb-3" />
                                    <p className="text-slate-300 font-bold text-lg mb-1">Awaiting Inspection Execution</p>
                                    <p className="text-slate-500 text-sm">Once the assigned unit submits the telemetry, the granular analysis will populate here.</p>
                                </div>
                            </div>
                        ) : (
                            <>
                                {/* Inspection Report Analysis View */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                                    <div className={`relative overflow-hidden p-6 rounded-2xl border ${passRate >= 80 ? 'bg-emerald-500/[0.03] border-emerald-500/10' : 'bg-amber-500/[0.03] border-amber-500/10'}`}>
                                        <div className={`absolute top-0 left-0 w-1 h-full ${passRate >= 80 ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                                        <p className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">Integrity Score</p>
                                        <div className="flex items-baseline gap-1.5">
                                            <p className={`text-5xl font-black ${passRate >= 80 ? 'text-emerald-400' : 'text-amber-400'}`}>{passRate}</p>
                                            <span className="text-2xl font-bold opacity-50">%</span>
                                        </div>
                                    </div>

                                    <div className={`relative overflow-hidden p-6 rounded-2xl border ${criticalIssues === 0 ? 'bg-emerald-500/[0.03] border-emerald-500/10' : 'bg-rose-500/[0.03] border-rose-500/10'}`}>
                                        <div className={`absolute top-0 left-0 w-1 h-full ${criticalIssues === 0 ? 'bg-emerald-500/50' : 'bg-rose-500'}`} />
                                        <p className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">Faults</p>
                                        <p className={`text-5xl font-black ${criticalIssues === 0 ? 'text-emerald-400' : 'text-rose-400'}`}>{criticalIssues}</p>
                                    </div>

                                    <div className="relative overflow-hidden bg-brand-blue/[0.03] border border-brand-blue/10 p-6 rounded-2xl">
                                        <div className="absolute top-0 left-0 w-1 h-full bg-brand-blue/50" />
                                        <p className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">Validated</p>
                                        <p className="text-5xl font-black text-white">{passedItems}<span className="text-2xl text-slate-500 ml-1">/{totalItems}</span></p>
                                    </div>
                                </div>

                                {/* Inspector Allocation Panel for Report View */}
                                <div className="mb-12">
                                    <InspectorAllocationPanel />
                                </div>

                                <div className="flex items-center gap-3 mb-8">
                                    <div className="p-2 rounded-xl bg-slate-800/50 border border-white/5 ring-1 ring-white/5">
                                        <FileText className="h-5 w-5 text-slate-300" />
                                    </div>
                                    <h3 className="text-2xl font-extrabold text-white tracking-tight">Granular Analysis</h3>
                                </div>

                                {sections.length === 0 ? (
                                    <div className="p-12 border border-dashed border-white/10 rounded-2xl text-center bg-white/[0.01]">
                                        <FileText className="w-10 h-10 text-slate-600 mx-auto mb-3" />
                                        <p className="text-slate-400 font-medium tracking-wide">Insufficient telemetry logged.</p>
                                    </div>
                                ) : (
                                    <div className="space-y-6">
                                        {sections.map((section, idx) => (
                                            <div key={idx} className="bg-slate-900/40 border border-white/5 rounded-2xl overflow-hidden shadow-lg group hover:border-white/10 transition-colors">
                                                <div className="px-6 py-5 border-b border-white/5 font-bold flex flex-wrap gap-4 justify-between items-center bg-white/[0.02]">
                                                    <h4 className="text-xl text-white tracking-tight">{section.name}</h4>
                                                    {section.stats.critical > 0 ? (
                                                        <span className="text-rose-400 flex items-center text-xs tracking-wider uppercase font-bold bg-rose-500/10 border border-rose-500/20 px-3 py-1.5 rounded-lg">
                                                            <AlertTriangle className="h-3.5 w-3.5 mr-1.5" /> Alert
                                                        </span>
                                                    ) : section.stats.passed === section.stats.total ? (
                                                        <span className="text-emerald-400 flex items-center text-xs tracking-wider uppercase font-bold bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-lg">
                                                            <CheckCircle className="h-3.5 w-3.5 mr-1.5" /> Clear
                                                        </span>
                                                    ) : (
                                                        <span className="text-amber-400 flex items-center text-xs tracking-wider uppercase font-bold bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 rounded-lg">
                                                            <AlertTriangle className="h-3.5 w-3.5 mr-1.5" /> Warning
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="divide-y divide-white/5 bg-slate-950/20">
                                                    {section.items.map((item, itemIdx) => (
                                                        <div key={itemIdx} className="p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 hover:bg-white/[0.02] transition-colors relative">
                                                            <div className={`absolute top-0 left-0 w-[2px] h-full opacity-0 group-hover:opacity-100 transition-opacity
                                                            ${item.status === 'pass' ? 'bg-emerald-500' : item.status === 'critical' ? 'bg-rose-500' : 'bg-amber-500'}`} />
                                                            <div className="lg:col-span-8">
                                                                <div className="flex items-start gap-4">
                                                                    <div className={`mt-1 p-1.5 rounded-lg shadow-lg shrink-0 border
                                                                    ${item.status === 'pass' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' :
                                                                            item.status === 'critical' ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' :
                                                                                'bg-amber-500/10 border-amber-500/20 text-amber-400'}`}>
                                                                        {item.status === 'pass' ? <CheckCircle className="h-5 w-5" /> : <AlertTriangle className="h-5 w-5" />}
                                                                    </div>
                                                                    <div>
                                                                        <h5 className="font-bold text-lg text-slate-100 mb-2 tracking-tight">{item.item}</h5>
                                                                        <div className="bg-slate-900/50 border border-white/5 rounded-xl p-4 text-slate-300 leading-relaxed text-sm shadow-inner">
                                                                            {item.notes || <span className="text-slate-500 italic">No notes.</span>}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            <div className="lg:col-span-4 h-full min-h-[140px] bg-slate-900/50 backdrop-blur-sm border border-white/5 rounded-2xl flex flex-col items-center justify-center text-slate-500 text-sm overflow-hidden relative shadow-inner">
                                                                <Sparkles className="w-6 h-6 mb-2 opacity-30" />
                                                                <span className="font-medium tracking-wide">No Image</span>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
