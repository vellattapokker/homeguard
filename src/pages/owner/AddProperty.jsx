import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import { ArrowLeft, Sparkles, Building, MapPin, Link as LinkIcon, Image as ImageIcon, Loader2, Upload } from "lucide-react";
import { owner, common } from "../../lib/api";

export default function AddProperty() {
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const fileInputRef = useRef(null);
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState('');

    const [formData, setFormData] = useState({
        title: '',
        propertyType: 'Independent House / Villa',
        address: '',
        city: '',
        pincode: '',
        mapsLink: '',
        imageUrl: ''
    });

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                setError('Image size should be less than 5MB');
                return;
            }
            setSelectedFile(file);
            const objectUrl = URL.createObjectURL(file);
            setPreviewUrl(objectUrl);
            setError('');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            let finalImageUrl = formData.imageUrl;

            // Upload image first if a file was selected
            if (selectedFile) {
                const uploadData = new FormData();
                uploadData.append('image', selectedFile);

                const uploadRes = await common.uploadImage(uploadData);
                finalImageUrl = `http://localhost:5000${uploadRes.data.url}`;
            }

            // Submit property details
            await owner.addProperty({
                ...formData,
                imageUrl: finalImageUrl
            });
            navigate('/owner');
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to complete registration. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    // Clean up temporary object URL to prevent memory leaks
    useEffect(() => {
        return () => {
            if (previewUrl && previewUrl.startsWith('blob:')) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [previewUrl]);

    return (
        <div className="min-h-screen bg-[#0A0D14] text-slate-100 font-sans selection:bg-brand-blue/30 selection:text-brand-blue-50 relative overflow-hidden pb-20">
            {/* Ambient Base Glows */}
            <div className="absolute top-0 left-0 w-full h-[600px] overflow-hidden pointer-events-none">
                <div className="absolute -top-[50%] right-[10%] w-[50%] h-[100%] bg-brand-blue/10 rounded-full blur-[120px] mix-blend-screen opacity-50" />
                <div className="absolute top-[10%] left-[-10%] w-[40%] h-[60%] bg-brand-purple/10 rounded-full blur-[100px] mix-blend-screen opacity-40" />
            </div>

            <div className="container mx-auto px-6 py-10 relative z-10 max-w-4xl">
                {/* Back Button */}
                <Button
                    variant="ghost"
                    onClick={() => navigate(-1)}
                    className="mb-8 pl-0 hover:bg-white/5 text-slate-400 hover:text-white transition-colors"
                >
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
                </Button>

                {/* Main Card */}
                <div className="bg-slate-900/40 backdrop-blur-xl border border-white/5 rounded-3xl overflow-hidden shadow-2xl relative">
                    <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

                    <div className="p-8 md:p-10 border-b border-white/5 bg-white/[0.01]">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-blue/10 border border-brand-blue/20 text-brand-blue text-xs font-bold tracking-widest uppercase mb-4">
                            <Sparkles className="w-3.5 h-3.5" /> Property Registration
                        </div>
                        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white mb-2">
                            Add New Property
                        </h1>
                        <p className="text-slate-400 text-base font-medium">
                            Register your property details for comprehensive inspection tracking.
                        </p>
                    </div>

                    <div className="p-8 md:p-10">
                        {error && (
                            <div className="mb-8 p-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-sm font-medium">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-8">
                            {/* Section 1: Basic Details */}
                            <div className="space-y-6">
                                <h3 className="text-lg font-bold text-white flex items-center gap-2 border-b border-white/5 pb-2">
                                    <Building className="w-5 h-5 text-brand-blue" />
                                    Property Information
                                </h3>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-300 mb-2">Property Name</label>
                                        <Input
                                            name="title"
                                            value={formData.title}
                                            onChange={handleChange}
                                            placeholder="e.g. Seaside Villa"
                                            required
                                            className="bg-slate-950/50 border-white/10 text-white placeholder-slate-500 focus:border-brand-blue/50 focus:ring-brand-blue/20"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-300 mb-2">Property Type</label>
                                        <div className="relative">
                                            <select
                                                name="propertyType"
                                                value={formData.propertyType}
                                                onChange={handleChange}
                                                className="w-full h-[46px] rounded-xl border border-white/10 bg-slate-950/50 px-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue/50 appearance-none font-medium transition-all"
                                            >
                                                <option className="bg-slate-900">Independent House / Villa</option>
                                                <option className="bg-slate-900">Apartment / Flat</option>
                                                <option className="bg-slate-900">Commercial Space</option>
                                            </select>
                                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-400">
                                                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Section 2: Location Details */}
                            <div className="space-y-6">
                                <h3 className="text-lg font-bold text-white flex items-center gap-2 border-b border-white/5 pb-2">
                                    <MapPin className="w-5 h-5 text-brand-purple-400" />
                                    Location Details
                                </h3>

                                <div className="space-y-6">
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-300 mb-2">Address Line 1</label>
                                        <Input
                                            name="address"
                                            value={formData.address}
                                            onChange={handleChange}
                                            placeholder="House No, Street Name, Area"
                                            required
                                            className="bg-slate-950/50 border-white/10 text-white placeholder-slate-500 focus:border-brand-blue/50 focus:ring-brand-blue/20"
                                        />
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-sm font-semibold text-slate-300 mb-2">City / Town</label>
                                            <Input
                                                name="city"
                                                value={formData.city}
                                                onChange={handleChange}
                                                placeholder="e.g. Kochi"
                                                required
                                                className="bg-slate-950/50 border-white/10 text-white placeholder-slate-500 focus:border-brand-blue/50 focus:ring-brand-blue/20"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-semibold text-slate-300 mb-2">Pincode</label>
                                            <Input
                                                name="pincode"
                                                value={formData.pincode}
                                                onChange={handleChange}
                                                placeholder="682001"
                                                required
                                                className="bg-slate-950/50 border-white/10 text-white placeholder-slate-500 focus:border-brand-blue/50 focus:ring-brand-blue/20"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-semibold text-slate-300 mb-2 flex items-center gap-2">
                                            Google Maps Link <span className="text-slate-500 font-normal shadow-sm">(Optional)</span>
                                        </label>
                                        <div className="relative">
                                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                                <LinkIcon className="h-4 w-4 text-slate-500" />
                                            </div>
                                            <Input
                                                name="mapsLink"
                                                value={formData.mapsLink}
                                                onChange={handleChange}
                                                placeholder="https://maps.app.goo.gl/..."
                                                className="pl-11 bg-slate-950/50 border-white/10 text-white placeholder-slate-500 focus:border-brand-blue/50 focus:ring-brand-blue/20"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Section 3: Media */}
                            <div className="space-y-6">
                                <h3 className="text-lg font-bold text-white flex items-center gap-2 border-b border-white/5 pb-2">
                                    <ImageIcon className="w-5 h-5 text-emerald-400" />
                                    Property Media
                                </h3>

                                <div>
                                    <label className="block text-sm font-semibold text-slate-300 mb-2">Property Image URL (Fallback)</label>
                                    <Input
                                        name="imageUrl"
                                        value={formData.imageUrl}
                                        onChange={handleChange}
                                        placeholder="https://example.com/image.jpg"
                                        className="bg-slate-950/50 border-white/10 text-white placeholder-slate-500 focus:border-brand-blue/50 focus:ring-brand-blue/20 mb-4"
                                    />

                                    <div className="relative">
                                        <input
                                            type="file"
                                            className="hidden"
                                            ref={fileInputRef}
                                            accept="image/*"
                                            onChange={handleFileChange}
                                        />

                                        {!previewUrl && !formData.imageUrl ? (
                                            <div
                                                onClick={() => fileInputRef.current?.click()}
                                                className="h-40 border-2 border-dashed border-white/20 rounded-xl flex flex-col items-center justify-center bg-white/[0.02] text-slate-400 hover:bg-white/[0.04] hover:border-brand-blue/50 transition-all cursor-pointer group"
                                            >
                                                <div className="p-3 rounded-full bg-white/5 group-hover:bg-brand-blue/20 group-hover:text-brand-blue transition-colors mb-3">
                                                    <Upload className="w-6 h-6" />
                                                </div>
                                                <p className="text-sm font-medium">Click to upload property photo</p>
                                                <p className="text-xs text-slate-500 mt-1">PNG, JPG up to 5MB</p>
                                            </div>
                                        ) : (
                                            <div className="rounded-xl border border-white/10 overflow-hidden relative group">
                                                <img
                                                    src={previewUrl || formData.imageUrl}
                                                    alt="Property Preview"
                                                    className="w-full h-56 object-cover"
                                                    onError={(e) => {
                                                        e.target.onerror = null;
                                                        e.target.src = 'https://via.placeholder.com/800x400?text=Invalid+Image';
                                                    }}
                                                />
                                                <div
                                                    onClick={() => fileInputRef.current?.click()}
                                                    className="absolute inset-0 bg-slate-900/60 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer backdrop-blur-sm"
                                                >
                                                    <Upload className="w-8 h-8 text-white mb-2" />
                                                    <span className="text-white font-semibold text-sm">Upload Different Image</span>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="pt-8 border-t border-white/5 flex flex-col-reverse sm:flex-row gap-4 justify-end">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => navigate(-1)}
                                    className="bg-transparent border-white/10 text-slate-300 hover:bg-white/5 hover:text-white rounded-xl font-semibold h-11 px-6"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={isLoading}
                                    className="bg-brand-blue hover:bg-brand-blue-600 text-white border-none shadow-[0_0_20px_-5px_rgba(59,130,246,0.4)] rounded-xl font-semibold h-11 px-8 min-w-[160px]"
                                >
                                    {isLoading ? (
                                        <div className="flex items-center gap-2">
                                            <Loader2 className="w-4 h-4 animate-spin" /> Uploading...
                                        </div>
                                    ) : (
                                        "Save Property"
                                    )}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
