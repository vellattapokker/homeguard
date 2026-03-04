import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import Button from "../../components/common/Button";
import { MapPin, Calendar, CheckCircle, Navigation, ShieldCheck, Activity, LogOut, Loader2, MessageCircle } from "lucide-react";
import { useGeolocation } from "../../hooks/useGeolocation";
import { inspector } from "../../lib/api";
import ChatWindow from "../../components/common/ChatWindow";

export default function InspectorDashboard() {
    const { location, loading: geoLoading, error: geoError } = useGeolocation();
    const navigate = useNavigate();
    const [jobs, setJobs] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [activeChat, setActiveChat] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchJobs();
    }, []);

    // Send location updates to server every 30 seconds
    useEffect(() => {
        if (!location?.latitude || !location?.longitude) return;

        // Send immediately
        inspector.updateLocation({ latitude: location.latitude, longitude: location.longitude }).catch(() => { });

        const interval = setInterval(() => {
            if (location?.latitude && location?.longitude) {
                inspector.updateLocation({ latitude: location.latitude, longitude: location.longitude }).catch(() => { });
            }
        }, 30000);

        return () => clearInterval(interval);
    }, [location?.latitude, location?.longitude]);

    const fetchJobs = async () => {
        try {
            const data = await inspector.getJobs();
            setJobs(data.data);
            setIsLoading(false);
        } catch (err) {
            console.error('Failed to fetch jobs:', err);
            setError('Failed to load assigned jobs.');
            setIsLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };

    return (
        <div className="min-h-screen bg-[#0A0D14] text-slate-100 font-sans selection:bg-brand-blue/30 selection:text-brand-blue-50 relative overflow-hidden pb-20">
            {/* Ambient Base Glows */}
            <div className="absolute top-0 left-0 w-full h-[600px] overflow-hidden pointer-events-none">
                <div className="absolute -top-[50%] right-[10%] w-[50%] h-[100%] bg-brand-blue/10 rounded-full blur-[120px] mix-blend-screen opacity-50" />
                <div className="absolute top-[10%] left-[-10%] w-[40%] h-[60%] bg-emerald-500/10 rounded-full blur-[100px] mix-blend-screen opacity-40" />
            </div>

            <div className="container mx-auto px-6 py-10 relative z-10 max-w-6xl">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold tracking-widest uppercase mb-4">
                            <ShieldCheck className="w-3.5 h-3.5" /> Field Operations
                        </div>
                        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white mb-2">
                            Inspector Dashboard
                        </h1>
                        <p className="text-slate-400 text-base font-medium flex items-center gap-2">
                            <Activity className="w-4 h-4" />
                            {geoLoading ? "Locating device..." : geoError ? "Location unavailable" : `Current Location: ${location?.latitude.toFixed(4)}, ${location?.longitude.toFixed(4)}`}
                        </p>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="px-4 py-2 rounded-xl bg-slate-900/50 border border-white/5 flex items-center gap-3 backdrop-blur-md">
                            <div className="relative flex h-3 w-3">
                                {(!geoError && location) && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>}
                                <span className={`relative inline-flex rounded-full h-3 w-3 ${!geoError && location ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                            </div>
                            <span className="text-sm font-semibold text-slate-300">
                                {!geoError && location ? 'GPS Active' : 'GPS Offline'}
                            </span>
                        </div>
                        <Button
                            variant="ghost"
                            onClick={handleLogout}
                            className="bg-slate-900/50 border border-white/5 text-slate-300 hover:bg-white/5 hover:text-white rounded-xl backdrop-blur-md"
                        >
                            <LogOut className="w-4 h-4 mr-2" /> Logout
                        </Button>
                    </div>
                </div>

                {/* Main Content */}
                <div className="space-y-6">
                    <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                        Assigned Jobs
                    </h2>

                    <div className="grid grid-cols-1 gap-6">
                        {isLoading ? (
                            <div className="flex items-center justify-center p-12 bg-slate-900/30 backdrop-blur-xl border border-white/5 rounded-3xl">
                                <Loader2 className="w-8 h-8 text-brand-blue animate-spin" />
                            </div>
                        ) : error ? (
                            <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-6 rounded-3xl text-center">
                                {error}
                            </div>
                        ) : jobs.length > 0 ? (
                            jobs.map((job) => (
                                <div key={job.id} className="bg-slate-900/40 backdrop-blur-xl border border-white/5 rounded-3xl overflow-hidden shadow-2xl relative group hover:border-brand-blue/30 transition-all duration-300 flex flex-col md:flex-row">
                                    {/* Left Accent Line */}
                                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-brand-blue to-emerald-400 opacity-80" />

                                    <div className="p-8 flex-1">
                                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                                            <div>
                                                <div className="flex items-center gap-3 mb-3">
                                                    <h3 className="text-xl font-bold text-white group-hover:text-brand-blue transition-colors">
                                                        {job.property}
                                                    </h3>
                                                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold tracking-wide ${job.status === 'pending' || job.status === 'scheduled'
                                                        ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                                                        : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                                        }`}>
                                                        {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
                                                    </span>
                                                </div>

                                                <div className="space-y-2">
                                                    <p className="text-slate-400 text-sm flex items-center font-medium">
                                                        <MapPin className="h-4 w-4 mr-2 text-brand-purple" /> {job.address}
                                                    </p>
                                                    <p className="text-slate-400 text-sm flex items-center font-medium">
                                                        <Calendar className="h-4 w-4 mr-2 text-brand-blue" /> {job.date}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex flex-row md:flex-col gap-3 justify-end md:w-48">
                                                <Button
                                                    variant="outline"
                                                    onClick={() => {
                                                        const destination = (job.latitude && job.longitude)
                                                            ? `${job.latitude},${job.longitude}`
                                                            : encodeURIComponent(job.address);
                                                        let url;
                                                        if (location?.latitude && location?.longitude) {
                                                            url = `https://www.google.com/maps/dir/${location.latitude},${location.longitude}/${destination}`;
                                                        } else {
                                                            url = `https://www.google.com/maps/search/?api=1&query=${destination}`;
                                                        }
                                                        window.open(url, '_blank');
                                                    }}
                                                    className="flex-1 w-full bg-slate-950/50 border-white/10 text-slate-300 hover:bg-white/5 hover:text-white rounded-xl font-semibold h-11"
                                                >
                                                    <Navigation className="h-4 w-4 mr-2 text-brand-blue" /> Navigate
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    onClick={() => setActiveChat({ id: job.id, title: job.property })}
                                                    className="flex-1 w-full bg-slate-900/50 border border-white/5 text-slate-300 hover:bg-brand-blue/10 hover:text-brand-blue rounded-xl font-semibold h-11"
                                                >
                                                    <MessageCircle className="h-4 w-4 mr-2" /> Chat
                                                </Button>
                                                <Link to={`/inspector/job/${job.id}`} className="flex-1 w-full block">
                                                    <Button className="w-full bg-brand-blue hover:bg-brand-blue-600 text-white border-none shadow-[0_0_20px_-5px_rgba(59,130,246,0.4)] rounded-xl font-semibold h-11">
                                                        Start Inspection
                                                    </Button>
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="bg-slate-900/30 backdrop-blur-xl border border-dashed border-white/10 rounded-3xl p-12 text-center relative overflow-hidden">
                                <CheckCircle className="h-16 w-16 text-emerald-500/50 mx-auto mb-4" />
                                <h3 className="text-xl font-bold text-white mb-2">All Caught Up!</h3>
                                <p className="text-slate-400 font-medium max-w-sm mx-auto">
                                    There are currently no pending jobs assigned to your queue. Enjoy your break!
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {activeChat && (
                <ChatWindow
                    inspectionId={activeChat.id}
                    title="Chat with Owner"
                    onClose={() => setActiveChat(null)}
                />
            )}
        </div>
    );
}
