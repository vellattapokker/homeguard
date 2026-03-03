import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { owner } from "../../lib/api";
import { ArrowLeft, Check, Loader2, CalendarDays, Clock, Shield, Sparkles } from "lucide-react";

const packages = [
    { id: 'basic', name: 'Basic Check', price: '₹1,500', features: ['Exterior photos', 'Gate/Door check', 'Mailbox check'] },
    { id: 'deep', name: 'Deep Inspection', price: '₹3,000', features: ['Interior & Exterior', 'Electrical check', 'Plumbing leak check', 'Pest activity check'] }
];

export default function ScheduleInspection() {
    const navigate = useNavigate();
    const [properties, setProperties] = useState([]);
    const [propertyId, setPropertyId] = useState("");
    const [preferredDate, setPreferredDate] = useState("");
    const [preferredTime, setPreferredTime] = useState("");
    const [selectedPackage, setSelectedPackage] = useState('basic');
    const [accessInstructions, setAccessInstructions] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);

    useEffect(() => {
        const fetchProperties = async () => {
            try {
                const res = await owner.getProperties();
                setProperties(res.data);
                if (res.data.length > 0) {
                    setPropertyId(res.data[0].id.toString());
                }
            } catch (err) {
                console.error("Failed to load properties:", err);
                setError("Could not load your properties.");
            } finally {
                setIsLoading(false);
            }
        };
        fetchProperties();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!propertyId || !preferredDate) {
            setError("Please select a property and a preferred date.");
            return;
        }

        setIsSubmitting(true);
        try {
            await owner.scheduleInspection({
                propertyId: parseInt(propertyId),
                preferredDate,
                preferredTime,
                packageType: selectedPackage,
                accessInstructions,
            });
            setSuccess(true);
            setTimeout(() => navigate("/owner"), 2000);
        } catch (err) {
            console.error("Booking failed:", err);
            setError(err.response?.data?.error || "Failed to schedule inspection. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    // Get today's date in YYYY-MM-DD format for the min attribute
    const today = new Date().toISOString().split('T')[0];

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#0A0D14] flex flex-col items-center justify-center relative overflow-hidden">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-brand-purple/20 rounded-full blur-[100px]" />
                <Loader2 className="w-10 h-10 animate-spin text-brand-purple relative z-10" />
                <p className="text-slate-400 mt-4 text-sm font-medium tracking-wide animate-pulse relative z-10">Loading Properties...</p>
            </div>
        );
    }

    if (success) {
        return (
            <div className="min-h-screen bg-[#0A0D14] flex flex-col items-center justify-center relative overflow-hidden">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-emerald-500/20 rounded-full blur-[100px]" />
                <div className="relative z-10 text-center">
                    <div className="w-20 h-20 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto mb-6 shadow-[0_0_40px_-5px_rgba(16,185,129,0.3)]">
                        <Check className="w-10 h-10 text-emerald-400" />
                    </div>
                    <h2 className="text-3xl font-extrabold text-white mb-2">Inspection Scheduled!</h2>
                    <p className="text-slate-400 font-medium">Redirecting to your dashboard...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0A0D14] text-slate-100 font-sans relative overflow-hidden pb-20">
            {/* Ambient glows */}
            <div className="absolute top-0 left-0 w-full h-[500px] overflow-hidden pointer-events-none">
                <div className="absolute -top-[50%] right-[10%] w-[50%] h-[100%] bg-brand-blue/10 rounded-full blur-[120px] mix-blend-screen opacity-50" />
                <div className="absolute top-[10%] left-[-10%] w-[40%] h-[60%] bg-brand-purple/10 rounded-full blur-[100px] mix-blend-screen opacity-40" />
            </div>

            <div className="container mx-auto px-6 py-10 relative z-10 max-w-5xl">
                {/* Back button */}
                <button
                    onClick={() => navigate(-1)}
                    className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-8 group"
                >
                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    <span className="text-sm font-medium">Back to Dashboard</span>
                </button>

                {/* Page header */}
                <div className="mb-10">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-purple/10 border border-brand-purple/20 text-brand-purple-400 text-xs font-bold tracking-widest uppercase mb-4">
                        <Sparkles className="w-3.5 h-3.5" /> Book Inspection
                    </div>
                    <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-white via-slate-200 to-slate-400 mb-2">
                        Schedule Check
                    </h1>
                    <p className="text-slate-400 text-base font-medium">
                        Request a certified inspector to visit your property.
                    </p>
                </div>

                {error && (
                    <div className="mb-6 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm font-medium">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Left: Form fields */}
                        <div className="lg:col-span-2">
                            <div className="bg-slate-900/40 backdrop-blur-xl border border-white/5 rounded-3xl overflow-hidden shadow-2xl relative">
                                <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

                                <div className="p-8 border-b border-white/5">
                                    <h2 className="text-2xl font-bold text-white mb-1">Inspection Details</h2>
                                    <p className="text-slate-400 text-sm font-medium">Fill in the details for your inspection request.</p>
                                </div>

                                <div className="p-8 space-y-6">
                                    {/* Property Select */}
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-300 mb-2">Select Property</label>
                                        {properties.length === 0 ? (
                                            <p className="text-sm text-amber-400 bg-amber-500/10 border border-amber-500/20 p-3 rounded-xl">
                                                You have no properties. Please add a property first.
                                            </p>
                                        ) : (
                                            <select
                                                value={propertyId}
                                                onChange={(e) => setPropertyId(e.target.value)}
                                                className="w-full h-12 rounded-xl border border-white/10 bg-white/5 px-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-brand-purple/50 focus:border-brand-purple/50 transition-all appearance-none cursor-pointer"
                                            >
                                                {properties.map((p) => (
                                                    <option key={p.id} value={p.id} className="bg-slate-900 text-white">
                                                        {p.title} — {p.address}
                                                    </option>
                                                ))}
                                            </select>
                                        )}
                                    </div>

                                    {/* Date & Time Row */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <label className="flex items-center gap-2 text-sm font-semibold text-slate-300 mb-2">
                                                <CalendarDays className="w-4 h-4 text-brand-purple-400" /> Preferred Date
                                            </label>
                                            <input
                                                type="date"
                                                value={preferredDate}
                                                onChange={(e) => setPreferredDate(e.target.value)}
                                                min={today}
                                                required
                                                className="w-full h-12 rounded-xl border border-white/10 bg-white/5 px-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-brand-purple/50 focus:border-brand-purple/50 transition-all"
                                            />
                                        </div>
                                        <div>
                                            <label className="flex items-center gap-2 text-sm font-semibold text-slate-300 mb-2">
                                                <Clock className="w-4 h-4 text-brand-blue" /> Preferred Time
                                            </label>
                                            <input
                                                type="time"
                                                value={preferredTime}
                                                onChange={(e) => setPreferredTime(e.target.value)}
                                                className="w-full h-12 rounded-xl border border-white/10 bg-white/5 px-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-brand-blue/50 focus:border-brand-blue/50 transition-all"
                                            />
                                        </div>
                                    </div>

                                    {/* Access Instructions */}
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-300 mb-2">Access Instructions</label>
                                        <textarea
                                            value={accessInstructions}
                                            onChange={(e) => setAccessInstructions(e.target.value)}
                                            rows={3}
                                            placeholder="e.g. Keys are with neighbor Mr. Thomas, flat 2B"
                                            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-purple/50 focus:border-brand-purple/50 transition-all resize-none"
                                        />
                                    </div>
                                </div>

                                {/* Submit button */}
                                <div className="p-8 pt-0">
                                    <button
                                        type="submit"
                                        disabled={isSubmitting || properties.length === 0}
                                        className="w-full h-14 bg-gradient-to-r from-brand-purple to-brand-blue text-white font-bold rounded-2xl text-base tracking-wide shadow-[0_0_30px_-5px_rgba(168,85,247,0.3)] hover:shadow-[0_0_40px_-5px_rgba(168,85,247,0.5)] disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center gap-2"
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <Loader2 className="w-5 h-5 animate-spin" />
                                                Scheduling...
                                            </>
                                        ) : (
                                            <>
                                                <Shield className="w-5 h-5" />
                                                Confirm Booking
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Right: Package selection */}
                        <div>
                            <div className="bg-slate-900/40 backdrop-blur-xl border border-white/5 rounded-3xl overflow-hidden shadow-2xl relative h-max">
                                <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

                                <div className="p-8 border-b border-white/5">
                                    <h2 className="text-2xl font-bold text-white mb-1">Select Package</h2>
                                    <p className="text-slate-400 text-sm font-medium">Choose the level of inspection.</p>
                                </div>

                                <div className="p-6 space-y-4">
                                    {packages.map((pkg) => (
                                        <div
                                            key={pkg.id}
                                            className={`relative border rounded-2xl p-5 cursor-pointer transition-all duration-300 group overflow-hidden ${selectedPackage === pkg.id
                                                ? 'border-brand-purple/50 bg-brand-purple/5 shadow-[0_0_25px_-5px_rgba(168,85,247,0.2)]'
                                                : 'border-white/10 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]'
                                                }`}
                                            onClick={() => setSelectedPackage(pkg.id)}
                                        >
                                            <div className="flex justify-between items-center mb-3">
                                                <h4 className="font-bold text-white text-base">{pkg.name}</h4>
                                                {selectedPackage === pkg.id && (
                                                    <div className="w-6 h-6 rounded-full bg-brand-purple/20 border border-brand-purple/40 flex items-center justify-center">
                                                        <Check className="h-3.5 w-3.5 text-brand-purple-400" />
                                                    </div>
                                                )}
                                            </div>
                                            <div className="text-2xl font-black text-white mb-4">{pkg.price}</div>
                                            <ul className="space-y-2.5">
                                                {pkg.features.map((feat, i) => (
                                                    <li key={i} className="text-sm text-slate-400 flex items-center gap-2.5">
                                                        <div className="w-1.5 h-1.5 rounded-full bg-brand-purple/60 shrink-0" />
                                                        {feat}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}
