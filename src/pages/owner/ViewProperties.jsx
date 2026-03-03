import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../../components/common/Button";
import { ArrowLeft, Home, MapPin, CheckCircle, Clock, Loader2, Plus, ClipboardCheck, Pencil, X, Save, Link as LinkIcon, LocateFixed } from "lucide-react";
import { owner } from "../../lib/api";

export default function ViewProperties() {
    const navigate = useNavigate();
    const [properties, setProperties] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [editingProperty, setEditingProperty] = useState(null);
    const [editForm, setEditForm] = useState({ title: "", address: "", description: "", mapsLink: "", latitude: "", longitude: "" });
    const [isSaving, setIsSaving] = useState(false);
    const [isLocating, setIsLocating] = useState(false);

    useEffect(() => {
        const fetchProperties = async () => {
            try {
                const res = await owner.getProperties();
                setProperties(res.data);
            } catch (err) {
                console.error("Failed to fetch properties:", err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchProperties();
    }, []);

    const openEdit = (property) => {
        setEditingProperty(property);
        setEditForm({
            title: property.title,
            address: property.address,
            description: property.description || "",
            mapsLink: property.maps_link || "",
            latitude: property.latitude || "",
            longitude: property.longitude || ""
        });
    };

    const extractCoordsFromMapsLink = (url) => {
        if (!url) return null;

        // Pattern 1: @lat,lng (standard Google Maps)
        // e.g. https://www.google.com/maps/place/.../@9.9816358,76.2998842,12z
        let match = url.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
        if (match) return { lat: match[1], lng: match[2] };

        // Pattern 2: ?q=lat,lng or &q=lat,lng
        match = url.match(/[?&]q=(-?\d+\.\d+)[,+](-?\d+\.\d+)/);
        if (match) return { lat: match[1], lng: match[2] };

        // Pattern 3: /dir/ or /search/ with coordinates
        match = url.match(/\/(-?\d+\.\d{4,}),(-?\d+\.\d{4,})/);
        if (match) return { lat: match[1], lng: match[2] };

        // Pattern 4: !3d (lat) and !4d (lng) in data params
        match = url.match(/!3d(-?\d+\.\d+).*!4d(-?\d+\.\d+)/);
        if (match) return { lat: match[1], lng: match[2] };

        // Pattern 5: ll=lat,lng
        match = url.match(/ll=(-?\d+\.\d+),(-?\d+\.\d+)/);
        if (match) return { lat: match[1], lng: match[2] };

        return null;
    };

    const handleMapsLinkChange = (url) => {
        const updated = { ...editForm, mapsLink: url };
        const coords = extractCoordsFromMapsLink(url);
        if (coords) {
            updated.latitude = coords.lat;
            updated.longitude = coords.lng;
        }
        setEditForm(updated);
    };

    const handleUseMyLocation = () => {
        if (!navigator.geolocation) return;
        setIsLocating(true);
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const lat = pos.coords.latitude.toFixed(6);
                const lng = pos.coords.longitude.toFixed(6);
                setEditForm(prev => ({
                    ...prev,
                    latitude: lat,
                    longitude: lng,
                    mapsLink: `https://www.google.com/maps?q=${lat},${lng}`
                }));
                setIsLocating(false);
            },
            () => setIsLocating(false),
            { enableHighAccuracy: true }
        );
    };

    const handleSave = async () => {
        if (!editForm.title.trim() || !editForm.address.trim()) return;
        setIsSaving(true);
        try {
            await owner.updateProperty(editingProperty.id, editForm);
            // Refresh list
            const res = await owner.getProperties();
            setProperties(res.data);
            setEditingProperty(null);
        } catch (err) {
            console.error("Failed to update property:", err);
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#0A0D14] flex items-center justify-center">
                <Loader2 className="w-10 h-10 animate-spin text-brand-blue" />
            </div>
        );
    }

    const getStatusStyle = (status) => {
        switch (status) {
            case 'inspection_scheduled':
                return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
            case 'completed':
            case 'approved':
                return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
            default:
                return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
        }
    };

    return (
        <div className="min-h-screen bg-[#0A0D14] text-slate-100 font-sans pb-20 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-[500px] overflow-hidden pointer-events-none">
                <div className="absolute -top-[50%] right-[10%] w-[50%] h-[100%] bg-brand-blue/10 rounded-full blur-[120px] mix-blend-screen opacity-50" />
                <div className="absolute top-[10%] left-[-10%] w-[40%] h-[60%] bg-brand-purple/10 rounded-full blur-[100px] mix-blend-screen opacity-40" />
            </div>

            <div className="container mx-auto px-6 py-10 max-w-6xl relative z-10">
                <div className="mb-10 border-b border-white/5 pb-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                    <div>
                        <Button
                            variant="ghost"
                            onClick={() => navigate('/owner')}
                            className="text-slate-400 hover:text-white mb-4 px-0 h-auto flex items-center gap-2"
                        >
                            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
                        </Button>
                        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-white via-slate-200 to-slate-400 mb-2">
                            My Properties
                        </h1>
                        <p className="text-slate-400 text-sm font-medium">
                            View and manage all your registered properties.
                        </p>
                    </div>
                    <Button
                        onClick={() => navigate('/owner/add-property')}
                        className="h-11 bg-white hover:bg-slate-100 text-slate-900 border-none shadow-[0_0_30px_-5px_rgba(255,255,255,0.2)] rounded-xl px-6 font-semibold flex items-center gap-2"
                    >
                        <Plus className="w-4 h-4" /> Add Property
                    </Button>
                </div>

                {properties.length === 0 ? (
                    <div className="bg-slate-900/30 backdrop-blur-xl border border-dashed border-white/10 rounded-3xl p-12 text-center">
                        <Home className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                        <h3 className="text-xl font-bold text-white mb-2">No Properties Yet</h3>
                        <p className="text-slate-400 font-medium max-w-sm mx-auto mb-6">
                            You haven't added any properties. Start by adding your first property.
                        </p>
                        <Button
                            onClick={() => navigate('/owner/add-property')}
                            className="bg-brand-blue hover:bg-brand-blue-600 text-white border-none rounded-xl px-6 h-11 font-semibold"
                        >
                            <Plus className="w-4 h-4 mr-2" /> Add Your First Property
                        </Button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {properties.map((property) => (
                            <div key={property.id} className="bg-slate-900/40 backdrop-blur-xl border border-white/5 rounded-2xl overflow-hidden group hover:border-white/10 transition-all duration-300 shadow-xl">
                                {property.image_url && (
                                    <div className="h-40 overflow-hidden relative">
                                        <img
                                            src={property.image_url.startsWith('http') ? property.image_url : `http://localhost:5000${property.image_url}`}
                                            alt={property.title}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0D14] to-transparent" />
                                    </div>
                                )}

                                <div className="p-6">
                                    <div className="flex items-start justify-between mb-3">
                                        <h3 className="text-lg font-bold text-white leading-tight">{property.title}</h3>
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => openEdit(property)}
                                                className="p-1.5 rounded-lg bg-white/5 hover:bg-brand-blue/20 text-slate-400 hover:text-brand-blue border border-white/5 hover:border-brand-blue/30 transition-all"
                                                title="Edit property"
                                            >
                                                <Pencil className="w-3.5 h-3.5" />
                                            </button>
                                            <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${getStatusStyle(property.status)}`}>
                                                {property.status.replace('_', ' ')}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="space-y-2 mb-4">
                                        <p className="text-slate-400 text-sm flex items-center gap-2">
                                            <MapPin className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
                                            <span className="truncate">{property.address}</span>
                                        </p>
                                        {property.description && (
                                            <p className="text-slate-500 text-xs">{property.description}</p>
                                        )}
                                        {property.maps_link && (
                                            <a
                                                href={property.maps_link}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-1.5 text-xs text-emerald-400 hover:text-emerald-300 transition-colors"
                                            >
                                                <LinkIcon className="w-3 h-3" /> View on Google Maps ↗
                                            </a>
                                        )}
                                    </div>

                                    <div className="flex items-center gap-4 pt-4 border-t border-white/5">
                                        <div className="flex items-center gap-1.5 text-xs text-slate-400">
                                            <ClipboardCheck className="w-3.5 h-3.5 text-blue-400" />
                                            <span>{property.inspection_count} inspections</span>
                                        </div>
                                        <div className="flex items-center gap-1.5 text-xs text-slate-400">
                                            <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                                            <span>{property.completed_count} completed</span>
                                        </div>
                                        <div className="flex items-center gap-1.5 text-xs text-slate-500 ml-auto">
                                            <Clock className="w-3.5 h-3.5" />
                                            <span>{new Date(property.created_at).toLocaleDateString()}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Edit Modal */}
            {editingProperty && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setEditingProperty(null)} />
                    <div className="relative bg-[#0F1219] border border-white/10 rounded-3xl p-8 w-full max-w-lg shadow-2xl">
                        <div className="absolute top-0 right-0 w-40 h-40 bg-brand-blue/10 rounded-full blur-[80px] pointer-events-none" />

                        <div className="flex items-center justify-between mb-6 relative z-10">
                            <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                <Pencil className="w-5 h-5 text-brand-blue" /> Edit Property
                            </h2>
                            <button
                                onClick={() => setEditingProperty(null)}
                                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="space-y-5 relative z-10">
                            <div>
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">Title</label>
                                <input
                                    type="text"
                                    value={editForm.title}
                                    onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                                    className="w-full h-12 bg-slate-900/50 border border-white/10 rounded-xl px-4 text-sm text-white focus:outline-none focus:border-brand-blue/50 focus:ring-1 focus:ring-brand-blue/50 transition-all"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">Address</label>
                                <input
                                    type="text"
                                    value={editForm.address}
                                    onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                                    className="w-full h-12 bg-slate-900/50 border border-white/10 rounded-xl px-4 text-sm text-white focus:outline-none focus:border-brand-blue/50 focus:ring-1 focus:ring-brand-blue/50 transition-all"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">Description</label>
                                <textarea
                                    value={editForm.description}
                                    onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                                    rows={3}
                                    className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-brand-blue/50 focus:ring-1 focus:ring-brand-blue/50 transition-all resize-none"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block flex items-center gap-2">
                                    <LinkIcon className="w-3.5 h-3.5 text-emerald-400" /> Google Maps Link
                                </label>
                                <input
                                    type="url"
                                    value={editForm.mapsLink}
                                    onChange={(e) => handleMapsLinkChange(e.target.value)}
                                    placeholder="https://maps.google.com/..."
                                    className="w-full h-12 bg-slate-900/50 border border-white/10 rounded-xl px-4 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all"
                                />
                            </div>
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                        <LocateFixed className="w-3.5 h-3.5 text-cyan-400" /> GPS Coordinates
                                    </label>
                                    <button
                                        type="button"
                                        onClick={handleUseMyLocation}
                                        disabled={isLocating}
                                        className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 transition-colors flex items-center gap-1 disabled:opacity-50"
                                    >
                                        {isLocating ? <Loader2 className="w-3 h-3 animate-spin" /> : <LocateFixed className="w-3 h-3" />}
                                        Use My Location
                                    </button>
                                </div>
                                <div className="flex gap-3">
                                    <input
                                        type="text"
                                        value={editForm.latitude}
                                        onChange={(e) => setEditForm({ ...editForm, latitude: e.target.value })}
                                        placeholder="Latitude"
                                        className="w-1/2 h-12 bg-slate-900/50 border border-white/10 rounded-xl px-4 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all"
                                    />
                                    <input
                                        type="text"
                                        value={editForm.longitude}
                                        onChange={(e) => setEditForm({ ...editForm, longitude: e.target.value })}
                                        placeholder="Longitude"
                                        className="w-1/2 h-12 bg-slate-900/50 border border-white/10 rounded-xl px-4 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all"
                                    />
                                </div>
                            </div>

                            <div className="flex gap-3 pt-2">
                                <Button
                                    onClick={() => setEditingProperty(null)}
                                    className="flex-1 h-11 bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 rounded-xl font-semibold"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    onClick={handleSave}
                                    disabled={isSaving || !editForm.title.trim() || !editForm.address.trim()}
                                    className="flex-1 h-11 bg-brand-blue hover:bg-brand-blue-600 text-white border-none rounded-xl font-semibold shadow-[0_0_20px_-5px_rgba(59,130,246,0.4)] disabled:opacity-40 flex items-center justify-center gap-2"
                                >
                                    {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Save className="w-4 h-4" /> Save Changes</>}
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
