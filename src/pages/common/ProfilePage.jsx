import { useState, useEffect } from "react";
import { User, Mail, Bell, Shield, MapPin, Phone, Loader2, ArrowLeft, CheckCircle, Package, Building, Calendar, Star } from "lucide-react";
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
            <div className="min-h-screen bg-[#0A0D14] flex flex-col items-center justify-center relative overflow-hidden">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-brand-purple/20 rounded-full blur-[100px]" />
                <Loader2 className="w-10 h-10 animate-spin text-brand-purple relative z-10" />
                <p className="text-slate-400 mt-4 text-sm font-medium tracking-wide animate-pulse relative z-10">Loading Profile Data...</p>
            </div>
        );
    }

    if (!profile) return null;

    const renderRoleStats = () => {
        if (!profile.stats) return null;

        if (profile.role === 'owner') {
            return (
                <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-8 text-center bg-slate-900/40 p-3 sm:p-4 border border-white/5 rounded-2xl w-full">
                    <div className="py-2 px-1">
                        <div className="text-xl sm:text-2xl font-black text-white">{profile.stats.totalProperties}</div>
                        <div className="text-[8px] sm:text-[10px] text-slate-400 font-bold uppercase tracking-wide mt-1 break-words">Properties</div>
                    </div>
                    <div className="border-l border-white/5 py-2 px-1">
                        <div className="text-xl sm:text-2xl font-black text-white">{profile.stats.totalInspections}</div>
                        <div className="text-[8px] sm:text-[10px] text-slate-400 font-bold uppercase tracking-wide mt-1 break-words">Inspections</div>
                    </div>
                    <div className="border-l border-white/5 py-2 px-1">
                        <div className="text-xl sm:text-2xl font-black text-emerald-400">{profile.stats.completedInspections}</div>
                        <div className="text-[8px] sm:text-[10px] text-slate-400 font-bold uppercase tracking-wide mt-1 break-words">Completed</div>
                    </div>
                </div>
            );
        }

        if (profile.role === 'inspector') {
            return (
                <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-8 text-center bg-slate-900/40 p-3 sm:p-4 border border-white/5 rounded-2xl w-full">
                    <div className="py-2 px-1">
                        <div className="text-xl sm:text-2xl font-black text-white">{profile.stats.totalAssigned}</div>
                        <div className="text-[8px] sm:text-[10px] text-slate-400 font-bold uppercase tracking-wide mt-1 break-words">Assigned</div>
                    </div>
                    <div className="border-l border-white/5 py-2 px-1">
                        <div className="text-xl sm:text-2xl font-black text-emerald-400">{profile.stats.completedJobs}</div>
                        <div className="text-[8px] sm:text-[10px] text-slate-400 font-bold uppercase tracking-wide mt-1 break-words">Completed</div>
                    </div>
                    <div className="border-l border-white/5 py-2 px-1">
                        <div className="text-xl sm:text-2xl font-black text-amber-400">{profile.stats.pendingJobs}</div>
                        <div className="text-[8px] sm:text-[10px] text-slate-400 font-bold uppercase tracking-wide mt-1 break-words">Pending</div>
                    </div>
                </div>
            );
        }

        if (profile.role === 'admin') {
            return (
                <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-8 text-center bg-slate-900/40 p-3 sm:p-4 border border-white/5 rounded-2xl w-full">
                    <div className="py-2 px-1">
                        <div className="text-xl sm:text-2xl font-black text-brand-blue">{profile.stats.totalUsers}</div>
                        <div className="text-[8px] sm:text-[10px] text-slate-400 font-bold uppercase tracking-wide mt-1 break-words">Platform Users</div>
                    </div>
                    <div className="border-l border-white/5 py-2 px-1">
                        <div className="text-xl sm:text-2xl font-black text-brand-purple">{profile.stats.totalProperties}</div>
                        <div className="text-[8px] sm:text-[10px] text-slate-400 font-bold uppercase tracking-wide mt-1 break-words">Properties</div>
                    </div>
                    <div className="border-l border-white/5 py-2 px-1">
                        <div className="text-xl sm:text-2xl font-black text-emerald-400">{profile.stats.totalInspections}</div>
                        <div className="text-[8px] sm:text-[10px] text-slate-400 font-bold uppercase tracking-wide mt-1 break-words">Inspections</div>
                    </div>
                </div>
            );
        }

        return null;
    };

    return (
        <div className="min-h-screen bg-[#0A0D14] text-slate-100 font-sans relative overflow-hidden pb-20">
            {/* Ambient glows */}
            <div className="absolute top-0 left-0 w-full h-[500px] overflow-hidden pointer-events-none">
                <div className="absolute -top-[50%] right-[10%] w-[50%] h-[100%] bg-brand-blue/10 rounded-full blur-[120px] mix-blend-screen opacity-50" />
                <div className="absolute top-[10%] left-[-10%] w-[40%] h-[60%] bg-brand-purple/10 rounded-full blur-[100px] mix-blend-screen opacity-40" />
            </div>

            <div className="container mx-auto px-6 py-10 relative z-10 max-w-4xl">
                {/* Back button */}
                <button
                    onClick={() => navigate(-1)}
                    className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-8 group"
                >
                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    <span className="text-sm font-medium">Back</span>
                </button>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Col - Card Profile */}
                    <div className="lg:col-span-2">
                        <div className="bg-slate-900/40 backdrop-blur-xl border border-white/5 rounded-3xl overflow-hidden shadow-2xl relative text-center pb-8 sticky top-24">
                            <div className="h-32 bg-gradient-to-br from-brand-blue/20 to-brand-purple/20 relative">
                                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-blue to-brand-purple" />
                            </div>

                            <div className="w-24 h-24 mx-auto -mt-12 mb-4 rounded-full border-4 border-[#0F1219] bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center relative shadow-xl">
                                <User className="w-10 h-10 text-slate-400" />
                                {profile.is_approved && (
                                    <div className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-emerald-500 border-2 border-[#0F1219] flex items-center justify-center">
                                        <CheckCircle className="w-3.5 h-3.5 text-white" />
                                    </div>
                                )}
                            </div>

                            <h2 className="text-2xl font-extrabold text-white mb-1">{profile.username}</h2>
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest bg-brand-purple/10 text-brand-purple-400 border border-brand-purple/20 mb-6 mt-2">
                                {profile.role}
                            </span>

                            <div className="px-6">
                                {renderRoleStats()}

                                <div className="text-sm text-slate-400 font-medium">
                                    Joined {new Date(profile.created_at).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Col - Settings */}
                    <div className="lg:col-span-1">
                        <div className="bg-slate-900/40 backdrop-blur-xl border border-white/5 rounded-3xl overflow-hidden shadow-2xl relative">
                            <div className="p-8 border-b border-white/5">
                                <h2 className="text-2xl font-bold text-white mb-1">Profile Settings</h2>
                                <p className="text-slate-400 text-sm font-medium">Update your personal information.</p>
                            </div>

                            <form onSubmit={handleSubmit} className="p-8 space-y-6">
                                {message && (
                                    <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium flex items-center gap-2">
                                        <CheckCircle className="w-4 h-4" />
                                        {message}
                                    </div>
                                )}

                                {error && (
                                    <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm font-medium">
                                        {error}
                                    </div>
                                )}

                                <div className="grid grid-cols-1 gap-6">
                                    {/* Full Name */}
                                    <div>
                                        <label className="flex items-center gap-2 text-sm font-semibold text-slate-300 mb-2">
                                            <User className="w-4 h-4 text-slate-500" /> Full Name
                                        </label>
                                        <input
                                            type="text"
                                            name="username"
                                            value={formData.username}
                                            onChange={handleChange}
                                            required
                                            className="w-full h-12 rounded-xl border border-white/10 bg-white/5 px-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-brand-purple/50 focus:border-brand-purple/50 transition-all font-medium"
                                        />
                                    </div>

                                    {/* Email Address */}
                                    <div>
                                        <label className="flex items-center gap-2 text-sm font-semibold text-slate-300 mb-2">
                                            <Mail className="w-4 h-4 text-slate-500" /> Email Address
                                        </label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            required
                                            className="w-full h-12 rounded-xl border border-white/10 bg-white/5 px-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-brand-purple/50 focus:border-brand-purple/50 transition-all font-medium"
                                        />
                                    </div>

                                    {/* Phone Number */}
                                    <div>
                                        <label className="flex items-center gap-2 text-sm font-semibold text-slate-300 mb-2">
                                            <Phone className="w-4 h-4 text-slate-500" /> Phone Number
                                        </label>
                                        <input
                                            type="tel"
                                            name="phone"
                                            value={formData.phone || ''}
                                            onChange={handleChange}
                                            placeholder="Not provided"
                                            className="w-full h-12 rounded-xl border border-white/10 bg-white/5 px-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-brand-purple/50 focus:border-brand-purple/50 transition-all font-medium"
                                        />
                                    </div>

                                    {/* Aadhaar Number (Read Only) */}
                                    <div>
                                        <label className="flex items-center gap-2 text-sm font-semibold text-slate-300 mb-2">
                                            <Shield className="w-4 h-4 text-slate-500" /> Govt. ID (Aadhaar)
                                        </label>
                                        <input
                                            type="text"
                                            value={profile.aadhaar_number ? `•••• •••• ${profile.aadhaar_number.slice(-4)}` : 'Not provided'}
                                            readOnly
                                            disabled
                                            className="w-full h-12 rounded-xl border border-white/5 bg-white/[0.02] px-4 text-sm text-slate-500 cursor-not-allowed font-medium"
                                        />
                                    </div>
                                </div>

                                {/* Save Button */}
                                <div className="pt-4 border-t border-white/5 mt-8 border-dashed">
                                    <Button
                                        type="submit"
                                        disabled={isSaving}
                                        className="h-12 px-8 bg-white hover:bg-slate-200 text-slate-900 border-none font-bold rounded-xl flex items-center gap-2 shadow-[0_0_20px_-5px_rgba(255,255,255,0.3)] transition-all ml-auto"
                                    >
                                        {isSaving ? (
                                            <>
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                                Saving...
                                            </>
                                        ) : (
                                            'Save Changes'
                                        )}
                                    </Button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
