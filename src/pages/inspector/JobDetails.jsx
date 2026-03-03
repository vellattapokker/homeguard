import { useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Button from "../../components/common/Button";
import {
    ArrowLeft, MapPin, CheckSquare, Camera, Upload, AlertCircle,
    ShieldCheck, Droplets, Zap, Wind, Bug, Lock, Home, Eye,
    Loader2, ChevronDown, ChevronUp, MessageSquare, Send, Check
} from "lucide-react";
import { useGeolocation } from "../../hooks/useGeolocation";
import ChatWindow from "../../components/common/ChatWindow";

const CHECKLIST = [
    {
        category: "Exterior – Compound & Entrance",
        icon: Home,
        color: "text-blue-400",
        bg: "bg-blue-500/10",
        border: "border-blue-500/20",
        items: [
            { id: "ext_1", label: "Main gate / compound door – lock and hinge condition" },
            { id: "ext_2", label: "Boundary walls – cracks, damages, or paint peeling" },
            { id: "ext_3", label: "Nameplate / house number visibility" },
            { id: "ext_4", label: "Mailbox condition and any accumulated mail" },
            { id: "ext_5", label: "Driveway / parking area – cleanliness and damage" },
            { id: "ext_6", label: "Outdoor lighting – bulbs and wiring" },
            { id: "ext_7", label: "Intercom / doorbell functionality" },
            { id: "ext_8", label: "CCTV cameras – working status and angle check" },
        ]
    },
    {
        category: "Garden & Outdoor Area",
        icon: Wind,
        color: "text-emerald-400",
        bg: "bg-emerald-500/10",
        border: "border-emerald-500/20",
        items: [
            { id: "grd_1", label: "Garden / lawn – watered, mowed, overgrown plants" },
            { id: "grd_2", label: "Plants & trees – health, trimming, fallen branches" },
            { id: "grd_3", label: "Outdoor water taps – leaks and drainage" },
            { id: "grd_4", label: "Swimming pool (if applicable) – water level, cleanliness" },
            { id: "grd_5", label: "Terrace / balcony – railings, waterproofing, cracks" },
            { id: "grd_6", label: "Rain gutters and drainage – blockage check" },
        ]
    },
    {
        category: "Doors, Windows & Locks",
        icon: Lock,
        color: "text-amber-400",
        bg: "bg-amber-500/10",
        border: "border-amber-500/20",
        items: [
            { id: "dw_1", label: "Main door – lock, handle, hinges, and weatherstrip" },
            { id: "dw_2", label: "All room doors – opening/closing smoothly" },
            { id: "dw_3", label: "Windows – latches, glass panes, mosquito nets" },
            { id: "dw_4", label: "Grills on windows and doors – rust or damage" },
            { id: "dw_5", label: "Sliding doors (if any) – track and rollers" },
            { id: "dw_6", label: "Key inventory check – all duplicates accounted for" },
        ]
    },
    {
        category: "Plumbing & Water Supply",
        icon: Droplets,
        color: "text-cyan-400",
        bg: "bg-cyan-500/10",
        border: "border-cyan-500/20",
        items: [
            { id: "plm_1", label: "Water tank level and cleanliness" },
            { id: "plm_2", label: "Water motor / pump – operation test" },
            { id: "plm_3", label: "All taps and faucets – leaks, flow pressure" },
            { id: "plm_4", label: "Bathroom drains – clogging, slow drain" },
            { id: "plm_5", label: "Toilet flush and commode – functioning properly" },
            { id: "plm_6", label: "Water heater / geyser – test and safety" },
            { id: "plm_7", label: "Visible pipe leaks – under sinks, exposed pipes" },
            { id: "plm_8", label: "Septic tank / sewage – odor, overflow signs" },
        ]
    },
    {
        category: "Electrical Systems",
        icon: Zap,
        color: "text-yellow-400",
        bg: "bg-yellow-500/10",
        border: "border-yellow-500/20",
        items: [
            { id: "elc_1", label: "Main switch / MCB – on/off status, tripping" },
            { id: "elc_2", label: "All light switches and sockets – functioning" },
            { id: "elc_3", label: "Ceiling fans – speed, noise, wobble" },
            { id: "elc_4", label: "Air conditioner – power on, cooling, filter" },
            { id: "elc_5", label: "Inverter / UPS / generator – battery and function" },
            { id: "elc_6", label: "Wiring – exposed, frayed, or loose connections" },
            { id: "elc_7", label: "Electrical meter reading noted" },
            { id: "elc_8", label: "Smoke detectors / fire alarms – test" },
        ]
    },
    {
        category: "Interior – Walls, Floors & Ceiling",
        icon: Eye,
        color: "text-purple-400",
        bg: "bg-purple-500/10",
        border: "border-purple-500/20",
        items: [
            { id: "int_1", label: "Walls – cracks, dampness, paint peeling, seepage marks" },
            { id: "int_2", label: "Ceiling – leaks, stains, sagging, mould" },
            { id: "int_3", label: "Floor tiles – cracks, loose tiles, stains" },
            { id: "int_4", label: "Wardrobes and cabinets – hinges, shelves, moisture" },
            { id: "int_5", label: "Kitchen platform and sink – cracks, drainage" },
            { id: "int_6", label: "Gas connection (if any) – valve closed, hose condition" },
            { id: "int_7", label: "Staircase – railing, steps, lighting" },
        ]
    },
    {
        category: "Pest & Safety Check",
        icon: Bug,
        color: "text-rose-400",
        bg: "bg-rose-500/10",
        border: "border-rose-500/20",
        items: [
            { id: "pst_1", label: "Termite / white ant infestation signs" },
            { id: "pst_2", label: "Rat / rodent activity – droppings, gnaw marks" },
            { id: "pst_3", label: "Cockroach or insect presence" },
            { id: "pst_4", label: "Bird nesting in vents, eaves, or balconies" },
            { id: "pst_5", label: "Fire extinguisher – availability and expiry" },
            { id: "pst_6", label: "Emergency exits – clear and accessible" },
        ]
    },
    {
        category: "Security & Access",
        icon: ShieldCheck,
        color: "text-indigo-400",
        bg: "bg-indigo-500/10",
        border: "border-indigo-500/20",
        items: [
            { id: "sec_1", label: "All entry points locked and secure" },
            { id: "sec_2", label: "Alarm system – test and battery status" },
            { id: "sec_3", label: "Security guard / watchman check-in (if applicable)" },
            { id: "sec_4", label: "Neighbourhood alert – unusual activity reported" },
            { id: "sec_5", label: "Spare keys deposited with trusted party" },
        ]
    }
];

export default function JobDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { location } = useGeolocation();
    const [locationVerified, setLocationVerified] = useState(false);
    const [checkedItems, setCheckedItems] = useState({});
    const [expandedCategories, setExpandedCategories] = useState({});
    const [remarks, setRemarks] = useState({});
    const [photos, setPhotos] = useState([]);
    const [finalNotes, setFinalNotes] = useState("");
    const [submitted, setSubmitted] = useState(false);
    const [showChat, setShowChat] = useState(false);
    const fileInputRef = useRef(null);

    const toggleCheck = (itemId) => {
        setCheckedItems(prev => ({ ...prev, [itemId]: !prev[itemId] }));
    };

    const toggleCategory = (cat) => {
        setExpandedCategories(prev => ({ ...prev, [cat]: !prev[cat] }));
    };

    const totalItems = CHECKLIST.reduce((sum, cat) => sum + cat.items.length, 0);
    const checkedCount = Object.values(checkedItems).filter(Boolean).length;
    const progress = Math.round((checkedCount / totalItems) * 100);

    const getCategoryProgress = (category) => {
        const checked = category.items.filter(item => checkedItems[item.id]).length;
        return { checked, total: category.items.length };
    };

    const handlePhotoUpload = (e) => {
        const files = Array.from(e.target.files);
        files.forEach(file => {
            const url = URL.createObjectURL(file);
            setPhotos(prev => [...prev, { file, url, name: file.name }]);
        });
    };

    return (
        <div className="min-h-screen bg-[#0A0D14] text-slate-100 font-sans pb-20 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-[500px] overflow-hidden pointer-events-none">
                <div className="absolute -top-[50%] right-[10%] w-[50%] h-[100%] bg-brand-blue/10 rounded-full blur-[120px] mix-blend-screen opacity-50" />
                <div className="absolute top-[10%] left-[-10%] w-[40%] h-[60%] bg-brand-purple/10 rounded-full blur-[100px] mix-blend-screen opacity-40" />
            </div>

            <div className="container mx-auto px-6 py-10 max-w-5xl relative z-10">
                {/* Header */}
                <div className="mb-10 border-b border-white/5 pb-8">
                    <Button
                        variant="ghost"
                        onClick={() => navigate(-1)}
                        className="text-slate-400 hover:text-white mb-4 px-0 h-auto flex items-center gap-2"
                    >
                        <ArrowLeft className="w-4 h-4" /> Back to Jobs
                    </Button>
                    <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-white via-slate-200 to-slate-400 mb-2">
                        Inspection #{id}
                    </h1>
                    <p className="text-slate-400 text-sm font-medium">
                        Complete the checklist below to submit your inspection report.
                    </p>
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center gap-4">
                        <Button
                            variant="secondary"
                            onClick={() => setShowChat(true)}
                            className="bg-brand-blue/10 hover:bg-brand-blue/20 text-brand-blue border-brand-blue/20"
                            icon={MessageSquare}
                        >
                            Chat with Owner
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-3 space-y-6">

                        {/* Step 1: Location Verification */}
                        <div className={`bg-slate-900/40 backdrop-blur-xl border rounded-2xl overflow-hidden ${locationVerified ? 'border-emerald-500/20' : 'border-brand-blue/30'}`}>
                            <div className="p-6">
                                <div className="flex items-center gap-3 mb-4">
                                    <div className={`p-2 rounded-xl ${locationVerified ? 'bg-emerald-500/10 border border-emerald-500/20' : 'bg-blue-500/10 border border-blue-500/20'}`}>
                                        <MapPin className={`w-5 h-5 ${locationVerified ? 'text-emerald-400' : 'text-blue-400'}`} />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-white">1. Location Verification</h3>
                                        <p className="text-xs text-slate-400">Confirm you are at the property</p>
                                    </div>
                                    {locationVerified && (
                                        <span className="ml-auto text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full">
                                            ✓ Verified
                                        </span>
                                    )}
                                </div>

                                <div className="bg-white/[0.02] border border-white/5 rounded-xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
                                    <div>
                                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Your GPS Coordinates</p>
                                        <p className="text-sm text-white font-mono">
                                            {location ? `${location.latitude.toFixed(6)}, ${location.longitude.toFixed(6)}` : 'Getting GPS...'}
                                        </p>
                                        {location?.accuracy && (
                                            <p className="text-[10px] text-slate-500 mt-0.5">Accuracy: ±{Math.round(location.accuracy)}m</p>
                                        )}
                                    </div>
                                    {!locationVerified && (
                                        <Button
                                            onClick={() => setLocationVerified(true)}
                                            disabled={!location}
                                            className="bg-brand-blue hover:bg-brand-blue-600 text-white border-none rounded-xl h-10 px-5 font-semibold text-sm disabled:opacity-40"
                                        >
                                            {!location ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                                            Verify & Continue
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Step 2: Detailed Checklist */}
                        <div className={`bg-slate-900/40 backdrop-blur-xl border border-white/5 rounded-2xl overflow-hidden transition-opacity ${locationVerified ? '' : 'opacity-40 pointer-events-none'}`}>
                            <div className="p-6 border-b border-white/5">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20">
                                        <CheckSquare className="w-5 h-5 text-amber-400" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-white">2. Inspection Checklist</h3>
                                        <p className="text-xs text-slate-400">{checkedCount} of {totalItems} items checked</p>
                                    </div>
                                </div>
                                {/* Progress bar */}
                                <div className="mt-4 h-2 bg-white/5 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-gradient-to-r from-brand-blue to-emerald-400 rounded-full transition-all duration-500"
                                        style={{ width: `${progress}%` }}
                                    />
                                </div>
                            </div>

                            <div className="p-4 space-y-3">
                                {CHECKLIST.map((category) => {
                                    const { checked, total } = getCategoryProgress(category);
                                    const isExpanded = expandedCategories[category.category] !== false; // default to expanded
                                    const allDone = checked === total;

                                    return (
                                        <div key={category.category} className={`border rounded-xl overflow-hidden transition-colors ${allDone ? 'border-emerald-500/20 bg-emerald-500/[0.03]' : 'border-white/5 bg-white/[0.01]'}`}>
                                            {/* Category Header */}
                                            <button
                                                onClick={() => toggleCategory(category.category)}
                                                className="w-full flex items-center gap-3 p-4 hover:bg-white/[0.02] transition-colors"
                                            >
                                                <div className={`p-1.5 rounded-lg ${category.bg} border ${category.border}`}>
                                                    <category.icon className={`w-4 h-4 ${category.color}`} />
                                                </div>
                                                <span className="text-sm font-bold text-white flex-1 text-left">{category.category}</span>
                                                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${allDone ? 'text-emerald-400 bg-emerald-500/10' : 'text-slate-400 bg-white/5'}`}>
                                                    {checked}/{total}
                                                </span>
                                                {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
                                            </button>

                                            {/* Items */}
                                            {isExpanded && (
                                                <div className="px-4 pb-4 space-y-1">
                                                    {category.items.map((item) => (
                                                        <div key={item.id}>
                                                            <label className={`flex items-start gap-3 p-3 rounded-lg cursor-pointer transition-colors ${checkedItems[item.id] ? 'bg-emerald-500/[0.05]' : 'hover:bg-white/[0.03]'}`}>
                                                                <input
                                                                    type="checkbox"
                                                                    checked={!!checkedItems[item.id]}
                                                                    onChange={() => toggleCheck(item.id)}
                                                                    className="mt-0.5 h-4 w-4 rounded border-slate-600 text-brand-blue focus:ring-brand-blue bg-slate-800 flex-shrink-0"
                                                                />
                                                                <span className={`text-sm font-medium ${checkedItems[item.id] ? 'text-emerald-300 line-through opacity-70' : 'text-slate-200'}`}>
                                                                    {item.label}
                                                                </span>
                                                            </label>
                                                            {/* Optional remark for each item */}
                                                            {checkedItems[item.id] && (
                                                                <div className="ml-10 mt-1 mb-2">
                                                                    <input
                                                                        type="text"
                                                                        placeholder="Add a remark (optional)..."
                                                                        value={remarks[item.id] || ""}
                                                                        onChange={(e) => setRemarks(prev => ({ ...prev, [item.id]: e.target.value }))}
                                                                        className="w-full h-8 bg-white/[0.03] border border-white/5 rounded-lg px-3 text-xs text-slate-300 placeholder:text-slate-600 focus:outline-none focus:border-brand-blue/30"
                                                                    />
                                                                </div>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Step 3: Evidence Upload */}
                        <div className={`bg-slate-900/40 backdrop-blur-xl border border-white/5 rounded-2xl overflow-hidden transition-opacity ${locationVerified ? '' : 'opacity-40 pointer-events-none'}`}>
                            <div className="p-6 border-b border-white/5">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/20">
                                        <Camera className="w-5 h-5 text-purple-400" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-white">3. Evidence Capture</h3>
                                        <p className="text-xs text-slate-400">Upload photos of the property condition</p>
                                    </div>
                                </div>
                            </div>
                            <div className="p-6">
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    multiple
                                    capture="environment"
                                    className="hidden"
                                    onChange={handlePhotoUpload}
                                />
                                <div
                                    onClick={() => fileInputRef.current?.click()}
                                    className="border-2 border-dashed border-white/10 rounded-xl p-8 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-white/[0.02] hover:border-brand-purple/30 transition-all"
                                >
                                    <Upload className="h-8 w-8 text-slate-500 mb-3" />
                                    <p className="text-sm text-slate-300 font-medium">Click to capture or upload photos</p>
                                    <p className="text-xs text-slate-500 mt-1">JPG, PNG • Multiple files supported</p>
                                </div>

                                {photos.length > 0 && (
                                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mt-4">
                                        {photos.map((photo, i) => (
                                            <div key={i} className="relative aspect-square rounded-xl overflow-hidden border border-white/5">
                                                <img src={photo.url} alt={photo.name} className="w-full h-full object-cover" />
                                                <button
                                                    onClick={() => setPhotos(prev => prev.filter((_, idx) => idx !== i))}
                                                    className="absolute top-1 right-1 bg-black/60 text-white w-5 h-5 rounded-full flex items-center justify-center text-xs"
                                                >
                                                    ×
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Step 4: Final Notes */}
                        <div className={`bg-slate-900/40 backdrop-blur-xl border border-white/5 rounded-2xl overflow-hidden transition-opacity ${locationVerified ? '' : 'opacity-40 pointer-events-none'}`}>
                            <div className="p-6 border-b border-white/5">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20">
                                        <MessageSquare className="w-5 h-5 text-rose-400" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-white">4. Inspector Notes</h3>
                                        <p className="text-xs text-slate-400">Add overall observations and recommendations</p>
                                    </div>
                                </div>
                            </div>
                            <div className="p-6">
                                <textarea
                                    value={finalNotes}
                                    onChange={(e) => setFinalNotes(e.target.value)}
                                    placeholder="Enter your overall observations, issues found, recommendations for the property owner..."
                                    rows={5}
                                    className="w-full bg-white/[0.03] border border-white/5 rounded-xl px-4 py-3 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-brand-blue/30 resize-none"
                                />
                            </div>
                        </div>

                        {/* Submit */}
                        {!submitted ? (
                            <Button
                                onClick={() => setSubmitted(true)}
                                disabled={!locationVerified || checkedCount === 0}
                                className="w-full h-14 bg-gradient-to-r from-brand-blue to-emerald-500 hover:from-brand-blue-600 hover:to-emerald-600 text-white border-none rounded-2xl font-bold text-base shadow-[0_0_40px_-10px_rgba(59,130,246,0.4)] disabled:opacity-30 disabled:shadow-none flex items-center justify-center gap-3"
                            >
                                <Send className="w-5 h-5" /> Submit Inspection Report
                            </Button>
                        ) : (
                            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-8 text-center">
                                <Check className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
                                <h3 className="text-xl font-bold text-white mb-1">Report Submitted!</h3>
                                <p className="text-sm text-slate-400">Your inspection report has been submitted for admin review.</p>
                            </div>
                        )}
                    </div>

                    {/* Sidebar */}
                    <div className="lg:col-span-1">
                        <div className="sticky top-10 space-y-4">
                            {/* Progress Card */}
                            <div className="bg-slate-900/40 backdrop-blur-xl border border-white/5 rounded-2xl p-5">
                                <h4 className="text-sm font-bold text-white mb-4">Progress</h4>

                                {/* Circular Progress */}
                                <div className="flex justify-center mb-4">
                                    <div className="relative w-24 h-24">
                                        <svg className="w-24 h-24 transform -rotate-90" viewBox="0 0 100 100">
                                            <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
                                            <circle cx="50" cy="50" r="40" fill="none" stroke="url(#progressGrad)" strokeWidth="8" strokeLinecap="round"
                                                strokeDasharray={`${progress * 2.51} 251`} />
                                            <defs>
                                                <linearGradient id="progressGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                                                    <stop offset="0%" stopColor="#3b82f6" />
                                                    <stop offset="100%" stopColor="#10b981" />
                                                </linearGradient>
                                            </defs>
                                        </svg>
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <span className="text-xl font-black text-white">{progress}%</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    {CHECKLIST.map((cat) => {
                                        const { checked, total } = getCategoryProgress(cat);
                                        const pct = Math.round((checked / total) * 100);
                                        return (
                                            <div key={cat.category} className="flex items-center gap-2">
                                                <cat.icon className={`w-3.5 h-3.5 ${cat.color} flex-shrink-0`} />
                                                <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                                                    <div className="h-full bg-gradient-to-r from-brand-blue to-emerald-400 rounded-full transition-all" style={{ width: `${pct}%` }} />
                                                </div>
                                                <span className="text-[10px] text-slate-500 w-7 text-right">{checked}/{total}</span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Stats */}
                            <div className="bg-slate-900/40 backdrop-blur-xl border border-white/5 rounded-2xl p-5 space-y-3">
                                <div className="flex justify-between text-xs">
                                    <span className="text-slate-500">Photos</span>
                                    <span className="text-white font-bold">{photos.length}</span>
                                </div>
                                <div className="flex justify-between text-xs">
                                    <span className="text-slate-500">Remarks</span>
                                    <span className="text-white font-bold">{Object.values(remarks).filter(Boolean).length}</span>
                                </div>
                                <div className="flex justify-between text-xs">
                                    <span className="text-slate-500">Location</span>
                                    <span className={`font-bold ${locationVerified ? 'text-emerald-400' : 'text-amber-400'}`}>
                                        {locationVerified ? 'Verified' : 'Pending'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {showChat && (
                <ChatWindow
                    inspectionId={id}
                    title="Chat with Owner"
                    onClose={() => setShowChat(false)}
                />
            )}
        </div>
    );
}
