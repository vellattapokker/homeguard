import { useState, useEffect } from "react";
import { User, Mail, Shield, Phone, Loader2, ArrowLeft, CheckCircle, Calendar } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../../lib/api"; // Will use generic api call since profile is shared
import Button from "../../components/common/Button";

export default function ProfilePage() {
    const navigate = useNavigate();
    const [profile, setProfile] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        username: '',
        email: '',
        phone: ''
    });

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await api.get('/profile');
                setProfile(res.data);
                setFormData({
                    username: res.data.username || '',
                    email: res.data.email || '',
                    phone: res.data.phone || ''
                });
            } catch (err) {
                console.error("Failed to fetch profile", err);
                setError("Failed to load profile data");
            } finally {
                setIsLoading(false);
            }
        };
        fetchProfile();
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        setMessage('');
        setError('');

        try {
            const res = await api.put('/profile', formData);
            setProfile(prev => ({ ...prev, ...res.data }));

            // Update local storage user
            const userString = localStorage.getItem('user');
            if (userString) {
                const user = JSON.parse(userString);
                localStorage.setItem('user', JSON.stringify({ ...user, ...res.data }));
            }

            setMessage('Profile updated successfully!');
            setTimeout(() => setMessage(''), 3000);
        } catch (err) {
            setError(err.response?.data?.error || "Failed to update profile");
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#05070A] flex flex-col items-center justify-center relative overflow-hidden">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-brand-purple/20 rounded-full blur-[120px] animate-pulse" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-brand-blue/20 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '1s' }} />
                <Loader2 className="w-12 h-12 animate-spin text-brand-purple relative z-10 drop-shadow-[0_0_15px_rgba(168,85,247,0.5)]" />
                <p className="text-slate-300 mt-6 text-sm font-bold tracking-widest uppercase animate-pulse relative z-10">Initializing Profile...</p>
            </div>
        );
    }

    if (!profile) {
        if (error) {
            return (
                <div className="min-h-screen bg-[#05070A] flex flex-col items-center justify-center relative overflow-hidden text-center px-6">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-rose-500/10 rounded-full blur-[100px]" />
                    <Shield className="w-16 h-16 text-rose-500/50 mb-6 drop-shadow-[0_0_15px_rgba(244,63,94,0.3)] relative z-10" />
                    <h2 className="text-2xl font-bold text-slate-100 mb-2 relative z-10">Oops, something went wrong!</h2>
                    <p className="text-rose-400 font-medium mb-8 relative z-10 bg-rose-500/10 py-2 px-4 rounded-xl border border-rose-500/20">{error}</p>
                    <button onClick={() => navigate(-1)} className="inline-flex items-center gap-2 bg-white/5 hover:bg-white/10 text-white px-6 py-3 rounded-full font-semibold transition-all hover:scale-105 border border-white/10 relative z-10">
                        <ArrowLeft className="w-4 h-4" /> Go Back
                    </button>
                </div>
            );
        }
        return null;
    }

    const renderRoleStats = () => {
        if (!profile.stats) return null;

        const statCardBase = "flex flex-col py-3 px-2 group cursor-default transition-all duration-300 hover:scale-[1.05]";
        const statValueBase = "text-xl sm:text-3xl font-black mb-1 tracking-tight drop-shadow-md";
        const statLabelBase = "text-[9px] sm:text-[11px] text-slate-400 font-bold uppercase tracking-wider group-hover:text-slate-300 transition-colors";
        const wrapperBase = "grid grid-cols-3 gap-2 sm:gap-4 mb-8 text-center bg-slate-900/40 backdrop-blur-2xl border border-white/10 rounded-3xl w-full relative overflow-hidden group/stats";

        const highlightGlow = <div className="absolute inset-0 bg-gradient-to-r from-brand-blue/0 via-brand-purple/5 to-brand-blue/0 opacity-0 group-hover/stats:opacity-100 transition-opacity duration-700 pointer-events-none" />;

        if (profile.role === 'owner') {
            return (
                <div className={wrapperBase}>
                    {highlightGlow}
                    <div className={`${statCardBase} relative z-10`}>
                        <div className={`${statValueBase} text-white`}>{profile.stats.totalProperties}</div>
                        <div className={statLabelBase}>Properties</div>
                    </div>
                    <div className={`${statCardBase} border-l border-white/5 relative z-10`}>
                        <div className={`${statValueBase} text-white`}>{profile.stats.totalInspections}</div>
                        <div className={statLabelBase}>Inspections</div>
                    </div>
                    <div className={`${statCardBase} border-l border-white/5 relative z-10`}>
                        <div className={`${statValueBase} text-transparent bg-clip-text bg-gradient-to-br from-emerald-400 to-emerald-600`}>{profile.stats.completedInspections}</div>
                        <div className={statLabelBase}>Completed</div>
                    </div>
                </div>
            );
        }

        if (profile.role === 'inspector') {
            return (
                <div className={wrapperBase}>
                    {highlightGlow}
                    <div className={`${statCardBase} relative z-10`}>
                        <div className={`${statValueBase} text-white`}>{profile.stats.totalAssigned}</div>
                        <div className={statLabelBase}>Assigned</div>
                    </div>
                    <div className={`${statCardBase} border-l border-white/5 relative z-10`}>
                        <div className={`${statValueBase} text-transparent bg-clip-text bg-gradient-to-br from-emerald-400 to-emerald-600`}>{profile.stats.completedJobs}</div>
                        <div className={statLabelBase}>Completed</div>
                    </div>
                    <div className={`${statCardBase} border-l border-white/5 relative z-10`}>
                        <div className={`${statValueBase} text-transparent bg-clip-text bg-gradient-to-br from-amber-400 to-amber-600`}>{profile.stats.pendingJobs}</div>
                        <div className={statLabelBase}>Pending</div>
                    </div>
                </div>
            );
        }

        if (profile.role === 'admin') {
            return (
                <div className={wrapperBase}>
                    {highlightGlow}
                    <div className={`${statCardBase} relative z-10`}>
                        <div className={`${statValueBase} text-transparent bg-clip-text bg-gradient-to-br from-brand-blue to-cyan-400`}>{profile.stats.totalUsers}</div>
                        <div className={statLabelBase}>Users</div>
                    </div>
                    <div className={`${statCardBase} border-l border-white/5 relative z-10`}>
                        <div className={`${statValueBase} text-transparent bg-clip-text bg-gradient-to-br from-brand-purple to-pink-400`}>{profile.stats.totalProperties}</div>
                        <div className={statLabelBase}>Properties</div>
                    </div>
                    <div className={`${statCardBase} border-l border-white/5 relative z-10`}>
                        <div className={`${statValueBase} text-transparent bg-clip-text bg-gradient-to-br from-emerald-400 to-emerald-600`}>{profile.stats.totalInspections}</div>
                        <div className={statLabelBase}>Inspections</div>
                    </div>
                </div>
            );
        }

        return null;
    };

    return (
        <div className="min-h-screen bg-[#05070A] text-slate-100 font-sans relative overflow-hidden pb-20 selection:bg-brand-purple/30">
            {/* Animated Ambient Background Glows */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
                <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] bg-brand-blue/20 rounded-full blur-[150px] mix-blend-screen opacity-50 animate-pulse" />
                <div className="absolute bottom-[-20%] left-[-10%] w-[50%] h-[50%] bg-brand-purple/20 rounded-full blur-[150px] mix-blend-screen opacity-40 animate-pulse" style={{ animationDelay: '2s' }} />

                {/* Subtle grid pattern overlay */}
                <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0zNiAzNGwyNCAyNHYtMjR6IiBmaWxsPSIjZmZmIiBmaWxsLW9wYWNpdHk9IjAuMDIiLz48L2c+PC9zdmc+')] opacity-20 mask-image:linear-gradient(to_bottom,white,transparent)" />
            </div>

            <div className="container mx-auto px-6 py-12 relative z-10 max-w-5xl">
                {/* Back button */}
                <button
                    onClick={() => navigate(-1)}
                    className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-all duration-300 mb-10 group bg-white/5 hover:bg-white/10 px-4 py-2 rounded-full backdrop-blur-md border border-white/5"
                >
                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1.5 transition-transform duration-300" />
                    <span className="text-sm font-semibold tracking-wide">Return to Dashboard</span>
                </button>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {/* Left Col - Card Profile */}
                    <div className="lg:col-span-5 w-full">
                        <div className="bg-slate-900/40 backdrop-blur-2xl border border-white/10 rounded-[2rem] overflow-hidden shadow-2xl relative text-center pb-10 group/card">
                            {/* Decorative top gradient banner */}
                            <div className="h-40 bg-gradient-to-br from-brand-blue/30 via-brand-purple/20 to-brand-blue/10 relative overflow-hidden">
                                <div className="absolute inset-0 bg-white/5 backdrop-blur-[2px]" />
                                <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                                {/* Abstract shapes */}
                                <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover/card:bg-brand-purple/20 transition-colors duration-700" />
                                <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-brand-blue/20 rounded-full blur-2xl group-hover/card:bg-brand-blue/40 transition-colors duration-700" />
                            </div>

                            {/* Avatar */}
                            <div className="w-32 h-32 mx-auto -mt-16 mb-6 rounded-full border-[6px] border-[#0A0D14] bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center relative shadow-2xl group-hover/card:scale-105 transition-transform duration-500">
                                <div className="absolute inset-0 rounded-full bg-gradient-to-br from-brand-blue/20 to-brand-purple/20 blur-md opacity-0 group-hover/card:opacity-100 transition-opacity duration-500" />
                                <User className="w-14 h-14 text-slate-300 relative z-10" />
                                {profile.is_approved && (
                                    <div className="absolute bottom-1 right-1 w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 border-[3px] border-[#0A0D14] flex items-center justify-center shadow-lg transform hover:scale-110 transition-transform">
                                        <CheckCircle className="w-4 h-4 text-white" />
                                    </div>
                                )}
                            </div>

                            <h2 className="text-3xl font-extrabold text-white mb-2 tracking-tight drop-shadow-md">{profile.username}</h2>
                            <div className="mb-8 relative inline-block">
                                <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest bg-brand-purple/10 text-brand-purple-300 border border-brand-purple/20 shadow-[0_0_15px_-5px_var(--tw-shadow-color)] shadow-brand-purple/50">
                                    <Shield className="w-3 h-3" />
                                    {profile.role}
                                </span>
                            </div>

                            <div className="px-8 flex flex-col items-center">
                                {renderRoleStats()}

                                <div className="inline-flex items-center gap-2 text-sm text-slate-400 font-medium bg-white/5 py-2 px-5 rounded-full border border-white/5 hover:bg-white/10 transition-colors duration-300 cursor-default">
                                    <Calendar className="w-4 h-4 text-slate-500" />
                                    Joined {new Date(profile.created_at).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Col - Settings */}
                    <div className="lg:col-span-7 w-full h-full">
                        <div className="bg-slate-900/40 backdrop-blur-2xl border border-white/10 rounded-[2rem] overflow-hidden shadow-2xl relative h-full flex flex-col">
                            {/* Header */}
                            <div className="p-8 sm:p-10 border-b border-white/5 relative overflow-hidden">
                                <div className="absolute -top-10 -right-10 w-64 h-64 bg-brand-purple/10 rounded-full blur-[80px]" />
                                <h2 className="text-3xl font-bold text-white mb-2 relative z-10">Profile Settings</h2>
                                <p className="text-slate-400 text-sm font-medium relative z-10">Manage your account details and preferences.</p>
                            </div>

                            {/* Form */}
                            <form onSubmit={handleSubmit} className="p-8 sm:p-10 space-y-8 flex-1 flex flex-col justify-between relative">
                                <div className="space-y-8">
                                    {message && (
                                        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-semibold flex items-center gap-3 animate-in fade-in slide-in-from-top-2 duration-300">
                                            <div className="bg-emerald-500/20 p-1.5 rounded-full"><CheckCircle className="w-4 h-4" /></div>
                                            {message}
                                        </div>
                                    )}

                                    {error && (
                                        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm font-semibold flex items-center gap-3 animate-in fade-in slide-in-from-top-2 duration-300">
                                            <div className="bg-rose-500/20 p-1.5 rounded-full"><Shield className="w-4 h-4" /></div>
                                            {error}
                                        </div>
                                    )}

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
                                        {/* Full Name */}
                                        <div className="group/input md:col-span-2">
                                            <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 ml-1 group-focus-within/input:text-brand-purple-300 transition-colors">
                                                <User className="w-4 h-4" /> Full Name
                                            </label>
                                            <div className="relative">
                                                <input
                                                    type="text"
                                                    name="username"
                                                    value={formData.username}
                                                    onChange={handleChange}
                                                    required
                                                    className="w-full h-14 rounded-2xl border border-white/10 bg-white/5 px-5 text-base text-white focus:outline-none focus:ring-2 focus:ring-brand-purple/50 focus:border-transparent focus:bg-white/10 transition-all font-medium placeholder:text-slate-600 shadow-inner"
                                                />
                                                <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-brand-blue/20 to-brand-purple/20 opacity-0 group-focus-within/input:opacity-100 pointer-events-none transition-opacity duration-500 -z-10 blur-xl" />
                                            </div>
                                        </div>

                                        {/* Email Address */}
                                        <div className="group/input">
                                            <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 ml-1 group-focus-within/input:text-brand-purple-300 transition-colors">
                                                <Mail className="w-4 h-4" /> Email Address
                                            </label>
                                            <div className="relative">
                                                <input
                                                    type="email"
                                                    name="email"
                                                    value={formData.email}
                                                    onChange={handleChange}
                                                    required
                                                    className="w-full h-14 rounded-2xl border border-white/10 bg-white/5 px-5 text-base text-white focus:outline-none focus:ring-2 focus:ring-brand-purple/50 focus:border-transparent focus:bg-white/10 transition-all font-medium placeholder:text-slate-600 shadow-inner"
                                                />
                                            </div>
                                        </div>

                                        {/* Phone Number */}
                                        <div className="group/input">
                                            <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 ml-1 group-focus-within/input:text-brand-purple-300 transition-colors">
                                                <Phone className="w-4 h-4" /> Phone Number
                                            </label>
                                            <div className="relative">
                                                <input
                                                    type="tel"
                                                    name="phone"
                                                    value={formData.phone || ''}
                                                    onChange={handleChange}
                                                    placeholder="Not provided"
                                                    className="w-full h-14 rounded-2xl border border-white/10 bg-white/5 px-5 text-base text-white focus:outline-none focus:ring-2 focus:ring-brand-purple/50 focus:border-transparent focus:bg-white/10 transition-all font-medium placeholder:text-slate-600 shadow-inner"
                                                />
                                            </div>
                                        </div>

                                        {/* Aadhaar Number (Read Only) - Only for Inspectors */}
                                        {profile.role === 'inspector' && (
                                            <div className="md:col-span-2">
                                                <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 ml-1">
                                                    <Shield className="w-4 h-4" /> Govt. ID (Aadhaar)
                                                </label>
                                                <input
                                                    type="text"
                                                    value={profile.aadhaar_number ? `•••• •••• ${profile.aadhaar_number.slice(-4)}` : 'Not provided'}
                                                    readOnly
                                                    disabled
                                                    className="w-full h-14 rounded-2xl border border-white/5 bg-black/20 px-5 text-base text-slate-500 cursor-not-allowed font-medium shadow-inner"
                                                />
                                                <p className="text-xs text-slate-500 mt-2 ml-2 font-medium">For security reasons, your Govt. ID cannot be changed here.</p>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Save Button */}
                                <div className="pt-8 mt-4 flex justify-end">
                                    <button
                                        type="submit"
                                        disabled={isSaving}
                                        className="h-14 px-10 bg-gradient-to-r from-brand-blue to-brand-purple hover:from-brand-blue/90 hover:to-brand-purple/90 text-white border-none font-bold text-base rounded-2xl flex items-center justify-center gap-3 shadow-[0_0_30px_-5px_rgba(99,102,241,0.5)] transition-all duration-300 hover:scale-[1.02] disabled:opacity-70 disabled:hover:scale-100 disabled:cursor-not-allowed group"
                                    >
                                        {isSaving ? (
                                            <>
                                                <Loader2 className="w-5 h-5 animate-spin" />
                                                Saving Changes...
                                            </>
                                        ) : (
                                            <>
                                                Save Verification
                                                <CheckCircle className="w-5 h-5 group-hover:scale-110 transition-transform" />
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
