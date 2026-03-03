import { useState } from "react";
import { X, Star, Loader2, Send, AlertCircle, CheckCircle } from "lucide-react";
import Button from "../common/Button";
import { feedback } from "../../lib/api";

export default function FeedbackModal({ inspection, onClose, onSuccess }) {
    const [rating, setRating] = useState(0);
    const [hover, setHover] = useState(0);
    const [comment, setComment] = useState("");
    const [type, setType] = useState("feedback"); // 'feedback' or 'complaint'
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (rating === 0 && type === 'feedback') return;

        setIsSubmitting(true);
        try {
            await feedback.submit({
                inspectionId: inspection.id,
                inspectorId: inspection.inspector_id,
                rating,
                comment,
                type
            });
            setIsSuccess(true);
            setTimeout(() => {
                onSuccess?.();
                onClose();
            }, 2000);
        } catch (err) {
            console.error("Failed to submit feedback:", err);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isSuccess) {
        return (
            <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
                <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={onClose} />
                <div className="bg-slate-900 border border-white/10 w-full max-w-md rounded-3xl p-8 relative z-10 text-center animate-in zoom-in-95 duration-300">
                    <div className="w-20 h-20 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto mb-6">
                        <CheckCircle className="w-10 h-10 text-emerald-500" />
                    </div>
                    <h2 className="text-2xl font-black text-white mb-2">Thank You!</h2>
                    <p className="text-slate-400 font-medium">Your {type} has been submitted successfully. We appreciate your input.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={onClose} />
            <div className="bg-slate-900 border border-white/10 w-full max-w-md rounded-3xl overflow-hidden relative z-10 animate-in zoom-in-95 duration-300 shadow-2xl">
                <div className="p-6 border-b border-white/5 flex items-center justify-between bg-slate-800/30">
                    <h2 className="text-lg font-black text-white">Share Your Experience</h2>
                    <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors p-1">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    <div className="flex bg-slate-950/40 p-1 rounded-2xl border border-white/5">
                        <button
                            type="button"
                            onClick={() => setType('feedback')}
                            className={`flex-1 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${type === 'feedback' ? 'bg-brand-blue text-white' : 'text-slate-500 hover:text-slate-300'
                                }`}
                        >
                            Feedback
                        </button>
                        <button
                            type="button"
                            onClick={() => setType('complaint')}
                            className={`flex-1 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${type === 'complaint' ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/20' : 'text-slate-500 hover:text-slate-300'
                                }`}
                        >
                            Complaint
                        </button>
                    </div>

                    {type === 'feedback' && (
                        <div className="space-y-3 text-center">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Rate the Service</label>
                            <div className="flex justify-center gap-2">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                        key={star}
                                        type="button"
                                        onClick={() => setRating(star)}
                                        onMouseEnter={() => setHover(star)}
                                        onMouseLeave={() => setHover(0)}
                                        className="transition-transform active:scale-90"
                                    >
                                        <Star
                                            className={`w-8 h-8 transition-colors ${star <= (hover || rating) ? "fill-brand-blue text-brand-blue" : "text-slate-700"
                                                }`}
                                        />
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                            {type === 'complaint' ? 'Describe the Issue' : 'Tell us more'}
                        </label>
                        <textarea
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            rows={4}
                            placeholder={type === 'complaint' ? "What went wrong during the inspection?" : "Share your thoughts on the service..."}
                            className="w-full bg-slate-950/50 border border-white/10 rounded-2xl p-4 text-sm text-white focus:outline-none focus:border-brand-blue/50 transition-all placeholder:text-slate-700 resize-none"
                            required={type === 'complaint'}
                        />
                    </div>

                    <Button
                        type="submit"
                        disabled={isSubmitting || (type === 'feedback' && rating === 0) || (type === 'complaint' && !comment.trim())}
                        className={`w-full h-12 rounded-2xl font-black uppercase tracking-[0.2em] text-xs border-none shadow-xl ${type === 'complaint' ? 'bg-rose-500 hover:bg-rose-600 text-white' : 'bg-brand-blue hover:bg-brand-blue-600 text-white'
                            }`}
                    >
                        {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                            <div className="flex items-center gap-2">
                                <Send className="w-4 h-4" /> Submit {type}
                            </div>
                        )}
                    </Button>
                </form>
            </div>
        </div>
    );
}
