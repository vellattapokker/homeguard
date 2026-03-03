import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { owner } from "../../lib/api";
import { ArrowLeft, Check, Loader2, CalendarDays, Clock, Shield, Sparkles, CreditCard, Lock, X, BadgeIndianRupee } from "lucide-react";

const packages = [
    { id: 'basic', name: 'Basic Check', price: 1500, features: ['Exterior photos', 'Gate/Door check', 'Mailbox check'] },
    { id: 'deep', name: 'Deep Inspection', price: 3000, features: ['Interior & Exterior', 'Electrical check', 'Plumbing leak check', 'Pest activity check'] }
];

// ─── Sample Payment Gateway Modal ───────────────────────────────────────
function PaymentModal({ amount, packageName, onSuccess, onClose }) {
    const [cardNumber, setCardNumber] = useState('');
    const [expiry, setExpiry] = useState('');
    const [cvv, setCvv] = useState('');
    const [cardHolder, setCardHolder] = useState('');
    const [processing, setProcessing] = useState(false);
    const [paymentDone, setPaymentDone] = useState(false);
    const [error, setError] = useState('');

    const formatCardNumber = (value) => {
        const v = value.replace(/\D/g, '').slice(0, 16);
        return v.replace(/(.{4})/g, '$1 ').trim();
    };

    const formatExpiry = (value) => {
        const v = value.replace(/\D/g, '').slice(0, 4);
        if (v.length >= 3) return v.slice(0, 2) + '/' + v.slice(2);
        return v;
    };

    const handlePay = (e) => {
        e.preventDefault();
        setError('');

        const rawCard = cardNumber.replace(/\s/g, '');
        if (rawCard.length < 16) { setError('Enter a valid 16-digit card number'); return; }
        if (expiry.length < 5) { setError('Enter a valid expiry (MM/YY)'); return; }
        if (cvv.length < 3) { setError('Enter a valid CVV'); return; }
        if (!cardHolder.trim()) { setError('Enter cardholder name'); return; }

        setProcessing(true);

        // Simulate payment processing — 2.5 seconds
        setTimeout(() => {
            setProcessing(false);
            setPaymentDone(true);

            // Generate a fake transaction ID
            const txnId = 'TXN' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase();

            setTimeout(() => {
                onSuccess(txnId);
            }, 1500);
        }, 2500);
    };

    // Payment success state
    if (paymentDone) {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
                <div className="relative w-full max-w-md bg-[#0F1219] border border-white/10 rounded-3xl overflow-hidden shadow-2xl p-10 text-center">
                    <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-400 via-emerald-500 to-teal-500" />
                    <div className="w-20 h-20 rounded-full bg-emerald-500/10 border-2 border-emerald-500/40 flex items-center justify-center mx-auto mb-6 shadow-[0_0_50px_-5px_rgba(16,185,129,0.4)] animate-bounce">
                        <Check className="w-10 h-10 text-emerald-400" />
                    </div>
                    <h3 className="text-2xl font-extrabold text-white mb-2">Payment Successful!</h3>
                    <p className="text-slate-400 text-sm font-medium mb-1">₹{amount.toLocaleString('en-IN')} paid successfully</p>
                    <p className="text-slate-500 text-xs">Creating your booking...</p>
                </div>
            </div>
        );
    }

    // Processing state
    if (processing) {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
                <div className="relative w-full max-w-md bg-[#0F1219] border border-white/10 rounded-3xl overflow-hidden shadow-2xl p-10 text-center">
                    <div className="absolute top-0 left-0 right-0 h-1">
                        <div className="h-full bg-gradient-to-r from-brand-purple via-brand-blue to-brand-purple animate-pulse rounded-full" style={{ animation: 'shimmer 1.5s ease-in-out infinite' }} />
                    </div>
                    <div className="w-16 h-16 mx-auto mb-6 relative">
                        <div className="absolute inset-0 rounded-full border-4 border-white/10" />
                        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-brand-purple animate-spin" />
                        <CreditCard className="w-6 h-6 text-brand-purple absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">Processing Payment</h3>
                    <p className="text-slate-400 text-sm font-medium">Securely processing ₹{amount.toLocaleString('en-IN')}...</p>
                    <p className="text-slate-500 text-xs mt-2 animate-pulse">Please do not close this window</p>
                </div>
            </div>
        );
    }

    // Payment form
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
            <div className="relative w-full max-w-lg bg-[#0F1219] border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
                {/* Header gradient bar */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-purple via-brand-blue to-emerald-400" />

                {/* Close button */}
                <button onClick={onClose} className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-all z-10">
                    <X className="w-4 h-4" />
                </button>

                {/* Header */}
                <div className="p-8 pb-0">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-brand-purple/20 to-brand-blue/20 border border-brand-purple/20 flex items-center justify-center">
                            <Shield className="w-6 h-6 text-brand-purple-400" />
                        </div>
                        <div>
                            <h3 className="text-lg font-extrabold text-white">HomeGuard Pay</h3>
                            <p className="text-xs text-slate-500 font-medium">Secure Payment Gateway</p>
                        </div>
                    </div>

                    {/* Amount card */}
                    <div className="bg-gradient-to-br from-brand-purple/10 to-brand-blue/10 border border-brand-purple/20 rounded-2xl p-5 mb-6">
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Amount to Pay</p>
                        <div className="flex items-baseline gap-1">
                            <span className="text-3xl font-black text-white">₹{amount.toLocaleString('en-IN')}</span>
                            <span className="text-sm text-slate-400 font-medium">.00</span>
                        </div>
                        <p className="text-xs text-brand-purple-400 font-semibold mt-1">{packageName} Package</p>
                    </div>
                </div>

                {/* Payment form */}
                <form onSubmit={handlePay} className="p-8 pt-0 space-y-5">
                    {error && (
                        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-medium">
                            {error}
                        </div>
                    )}

                    {/* Card Number */}
                    <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Card Number</label>
                        <div className="relative">
                            <input
                                type="text"
                                value={cardNumber}
                                onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                                placeholder="4111 1111 1111 1111"
                                className="w-full h-12 rounded-xl border border-white/10 bg-white/5 pl-12 pr-4 text-sm text-white font-mono tracking-widest placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-brand-purple/50 focus:border-brand-purple/50 transition-all"
                            />
                            <CreditCard className="w-5 h-5 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2" />
                        </div>
                    </div>

                    {/* Cardholder Name */}
                    <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Cardholder Name</label>
                        <input
                            type="text"
                            value={cardHolder}
                            onChange={(e) => setCardHolder(e.target.value)}
                            placeholder="JOHN DOE"
                            className="w-full h-12 rounded-xl border border-white/10 bg-white/5 px-4 text-sm text-white uppercase tracking-wider placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-brand-purple/50 focus:border-brand-purple/50 transition-all"
                        />
                    </div>

                    {/* Expiry & CVV */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Expiry</label>
                            <input
                                type="text"
                                value={expiry}
                                onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                                placeholder="MM/YY"
                                className="w-full h-12 rounded-xl border border-white/10 bg-white/5 px-4 text-sm text-white font-mono tracking-widest placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-brand-purple/50 focus:border-brand-purple/50 transition-all"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">CVV</label>
                            <div className="relative">
                                <input
                                    type="password"
                                    value={cvv}
                                    onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 3))}
                                    placeholder="•••"
                                    className="w-full h-12 rounded-xl border border-white/10 bg-white/5 pl-4 pr-12 text-sm text-white font-mono tracking-widest placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-brand-purple/50 focus:border-brand-purple/50 transition-all"
                                />
                                <Lock className="w-4 h-4 text-slate-500 absolute right-4 top-1/2 -translate-y-1/2" />
                            </div>
                        </div>
                    </div>

                    {/* Pay Button */}
                    <button
                        type="submit"
                        className="w-full h-14 bg-gradient-to-r from-brand-purple to-brand-blue text-white font-bold rounded-2xl text-base tracking-wide shadow-[0_0_30px_-5px_rgba(168,85,247,0.4)] hover:shadow-[0_0_50px_-5px_rgba(168,85,247,0.6)] transition-all duration-300 flex items-center justify-center gap-2"
                    >
                        <Lock className="w-4 h-4" />
                        Pay ₹{amount.toLocaleString('en-IN')}
                    </button>

                    {/* Security footer */}
                    <div className="flex items-center justify-center gap-2 pt-2">
                        <Lock className="w-3 h-3 text-emerald-500" />
                        <p className="text-[10px] text-slate-500 font-semibold tracking-wider uppercase">Secured with 256-bit SSL Encryption</p>
                    </div>

                    {/* Test card hint */}
                    <div className="bg-brand-blue/5 border border-brand-blue/10 rounded-xl p-3 text-center">
                        <p className="text-[10px] text-brand-blue font-bold uppercase tracking-wider mb-0.5">Demo Mode</p>
                        <p className="text-[11px] text-slate-400">Use card: <span className="font-mono text-white">4111 1111 1111 1111</span> • Any expiry & CVV</p>
                    </div>
                </form>
            </div>
        </div>
    );
}

// ─── Main Component ─────────────────────────────────────────────────────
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
    const [showPayment, setShowPayment] = useState(false);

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

    const selectedPkg = packages.find(p => p.id === selectedPackage);

    const handleProceedToPay = (e) => {
        e.preventDefault();
        setError("");

        if (!propertyId || !preferredDate) {
            setError("Please select a property and a preferred date.");
            return;
        }

        setShowPayment(true);
    };

    const handlePaymentSuccess = async (transactionId) => {
        setShowPayment(false);
        setIsSubmitting(true);
        try {
            await owner.scheduleInspection({
                propertyId: parseInt(propertyId),
                preferredDate,
                preferredTime,
                packageType: selectedPackage,
                accessInstructions,
                paymentId: transactionId,
                paymentAmount: selectedPkg.price,
                paymentStatus: 'paid',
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
                    <h2 className="text-3xl font-extrabold text-white mb-2">Booking Confirmed!</h2>
                    <p className="text-emerald-400 font-semibold text-sm mb-1">Payment of ₹{selectedPkg.price.toLocaleString('en-IN')} received</p>
                    <p className="text-slate-400 font-medium text-sm">Redirecting to your dashboard...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0A0D14] text-slate-100 font-sans relative overflow-hidden pb-20">
            {/* Payment Modal */}
            {showPayment && (
                <PaymentModal
                    amount={selectedPkg.price}
                    packageName={selectedPkg.name}
                    onSuccess={handlePaymentSuccess}
                    onClose={() => setShowPayment(false)}
                />
            )}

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

                <form onSubmit={handleProceedToPay}>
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
                                                Creating Booking...
                                            </>
                                        ) : (
                                            <>
                                                <BadgeIndianRupee className="w-5 h-5" />
                                                Pay ₹{selectedPkg.price.toLocaleString('en-IN')} & Book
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
                                            <div className="text-2xl font-black text-white mb-4">₹{pkg.price.toLocaleString('en-IN')}</div>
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

                                {/* Order summary */}
                                <div className="p-6 pt-0">
                                    <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-5">
                                        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Order Summary</p>
                                        <div className="flex justify-between items-center mb-2">
                                            <span className="text-sm text-slate-400">{selectedPkg.name}</span>
                                            <span className="text-sm text-white font-semibold">₹{selectedPkg.price.toLocaleString('en-IN')}</span>
                                        </div>
                                        <div className="flex justify-between items-center mb-2">
                                            <span className="text-sm text-slate-400">GST (18%)</span>
                                            <span className="text-sm text-white font-semibold">Included</span>
                                        </div>
                                        <div className="border-t border-white/5 mt-3 pt-3 flex justify-between items-center">
                                            <span className="text-sm font-bold text-white">Total</span>
                                            <span className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-brand-purple to-brand-blue">₹{selectedPkg.price.toLocaleString('en-IN')}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}
