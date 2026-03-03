import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../../components/common/Button";
import { ArrowLeft, Loader2, Sparkles, Clock, CheckCircle, AlertTriangle, Building, Calendar, Package, BadgeIndianRupee, MessageCircle, Star } from "lucide-react";
import { owner } from "../../lib/api";
import ChatWindow from "../../components/common/ChatWindow";
import FeedbackModal from "../../components/owner/FeedbackModal";

export default function OwnerViewBookings() {
    const navigate = useNavigate();
    const [bookings, setBookings] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [activeChat, setActiveChat] = useState(null);
    const [feedbackBooking, setFeedbackBooking] = useState(null);

    useEffect(() => {
        const fetchBookings = async () => {
            try {
                const res = await owner.getInspections();
                setBookings(res.data || []);
            } catch (err) {
                console.error("Failed to fetch bookings:", err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchBookings();
    }, []);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#0A0D14] flex flex-col items-center justify-center relative overflow-hidden">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-brand-purple/20 rounded-full blur-[100px]" />
                <Loader2 className="w-10 h-10 animate-spin text-brand-purple relative z-10" />
                <p className="text-slate-400 mt-4 text-sm font-medium tracking-wide animate-pulse relative z-10">Syncing Booking Ledger...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0A0D14] text-slate-100 font-sans pb-20 relative overflow-hidden">
            {/* Ambient Base Glows */}
            <div className="absolute top-0 left-0 w-full h-[500px] overflow-hidden pointer-events-none">
                <div className="absolute -top-[50%] right-[10%] w-[50%] h-[100%] bg-brand-purple/10 rounded-full blur-[120px] mix-blend-screen opacity-50" />
            </div>

            <div className="container mx-auto px-6 py-10 relative z-10 max-w-6xl">
                {/* Header */}
                <div className="mb-12 border-b border-white/5 pb-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                    <div>
                        <Button
                            variant="ghost"
                            onClick={() => navigate('/owner')}
                            className="text-slate-400 hover:text-white mb-4 px-0 h-auto flex items-center gap-2"
                        >
                            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
                        </Button>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-purple/10 border border-brand-purple/20 text-brand-purple-400 text-xs font-bold tracking-widest uppercase mb-4">
                            <Calendar className="w-3.5 h-3.5" /> Appointments
                        </div>
                        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-white via-slate-200 to-slate-400 mb-2">
                            My Bookings
                        </h1>
                        <p className="text-slate-400 text-sm font-medium">
                            Track the status of your scheduled and historical property inspections.
                        </p>
                    </div>
                </div>

                {bookings.length === 0 ? (
                    <div className="bg-slate-900/30 backdrop-blur-xl border border-dashed border-white/10 rounded-3xl p-16 text-center">
                        <Clock className="w-16 h-16 text-slate-700 mx-auto mb-4 opacity-50" />
                        <h3 className="text-xl font-bold text-white mb-2">No Bookings Found</h3>
                        <p className="text-slate-400 font-medium max-w-sm mx-auto mb-8">
                            You haven't scheduled any property inspections yet.
                        </p>
                        <Button
                            onClick={() => navigate('/owner/schedule')}
                            className="bg-brand-purple hover:bg-brand-purple-600 text-white border-none rounded-xl px-8 h-12 font-bold shadow-[0_0_25px_-5px_rgba(168,85,247,0.4)]"
                        >
                            Schedule a Check
                        </Button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-6">
                        {bookings.map((booking) => {
                            const reportData = booking.report_data || {};
                            return (
                                <div key={booking.id} className="bg-slate-900/40 backdrop-blur-xl border border-white/5 rounded-3xl overflow-hidden group hover:border-white/10 transition-all duration-300 shadow-xl overflow-hidden relative">
                                    <div className="absolute top-0 left-0 w-1.5 h-full bg-brand-purple-500 opacity-0 group-hover:opacity-100 transition-opacity" />

                                    <div className="p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                                        <div className="flex-1 space-y-6">
                                            <div className="flex items-start gap-5">
                                                <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                                                    <Building className="w-7 h-7 text-brand-purple-400" />
                                                </div>
                                                <div>
                                                    <div className="text-[10px] font-black text-brand-purple-400 uppercase tracking-[0.2em] mb-1">ID: INS-{booking.id.toString().padStart(5, '0')}</div>
                                                    <h3 className="text-2xl font-black text-white group-hover:text-brand-purple-300 transition-colors leading-tight">{booking.property}</h3>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                                                <div className="flex items-center gap-3">
                                                    <Calendar className="w-5 h-5 text-slate-500" />
                                                    <div>
                                                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Scheduled For</p>
                                                        <p className="text-sm font-bold text-slate-200">{new Date(booking.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <Clock className="w-5 h-5 text-slate-500" />
                                                    <div>
                                                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Time Slot</p>
                                                        <p className="text-sm font-bold text-slate-200">{new Date(booking.date).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <Package className="w-5 h-5 text-slate-500" />
                                                    <div>
                                                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Plan</p>
                                                        <p className="text-sm font-bold text-slate-200 capitalize">{reportData.packageType || 'Basic Check'}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <BadgeIndianRupee className="w-5 h-5 text-slate-500" />
                                                    <div>
                                                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Payment</p>
                                                        {reportData.paymentStatus === 'paid' ? (
                                                            <p className="text-sm font-bold text-emerald-400">₹{Number(reportData.paymentAmount).toLocaleString('en-IN')} Paid ✓</p>
                                                        ) : (
                                                            <p className="text-sm font-bold text-amber-400">Unpaid</p>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex flex-col sm:flex-row items-center gap-4 lg:shrink-0">
                                            <div className={`px-5 py-2 rounded-2xl text-xs font-black uppercase tracking-[0.15em] border
                                                ${booking.status === "approved" || booking.status === "completed" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-[0_0_15px_-5px_rgba(16,185,129,0.3)]" :
                                                    booking.status === "review_pending" ? "bg-amber-500/10 text-amber-400 border-amber-500/20 shadow-[0_0_15px_-5px_rgba(245,158,11,0.3)]" :
                                                        "bg-blue-500/10 text-blue-400 border-blue-500/20 shadow-[0_0_15px_-5px_rgba(59,130,246,0.3)]"
                                                }`}>
                                                {booking.status.replace('_', ' ')}
                                            </div>

                                            {booking.inspector_id && booking.status !== 'completed' && booking.status !== 'approved' && (
                                                <Button
                                                    variant="secondary"
                                                    onClick={() => setActiveChat({ id: booking.id, title: booking.property })}
                                                    className="w-full sm:w-auto hover:bg-brand-blue/20 h-11 px-5 rounded-2xl border-white/10"
                                                    icon={MessageCircle}
                                                >
                                                    Chat
                                                </Button>
                                            )}

                                            {(booking.status === 'approved' || booking.status === 'completed') && (
                                                <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
                                                    <Button
                                                        variant="ghost"
                                                        onClick={() => setFeedbackBooking(booking)}
                                                        className="w-full sm:w-auto hover:bg-amber-500/10 hover:text-amber-400 h-11 px-5 rounded-2xl border-white/5"
                                                        icon={Star}
                                                    >
                                                        Review
                                                    </Button>
                                                    <Button
                                                        onClick={() => navigate(`/owner/report/${booking.id}`)}
                                                        className="w-full sm:w-auto bg-brand-purple hover:bg-brand-purple-600 border-none text-white h-11 px-6 rounded-2xl font-bold transition-all shadow-lg"
                                                    >
                                                        View Report
                                                    </Button>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {booking.report_data && booking.report_data.accessInstructions && (
                                        <div className="px-8 pb-8">
                                            <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-4">
                                                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Access Instructions</p>
                                                <p className="text-sm text-slate-400 font-medium italic">"{booking.report_data.accessInstructions}"</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {activeChat && (
                <ChatWindow
                    inspectionId={activeChat.id}
                    title={activeChat.title}
                    onClose={() => setActiveChat(null)}
                />
            )}

            {feedbackBooking && (
                <FeedbackModal
                    inspection={feedbackBooking}
                    onClose={() => setFeedbackBooking(null)}
                    onSuccess={() => {
                        // Refresh bookings to potentially hide review button if we added logic for that
                    }}
                />
            )}
        </div>
    );
}
