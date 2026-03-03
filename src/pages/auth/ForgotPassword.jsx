import { useState } from "react";
import { Link } from "react-router-dom";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import { Mail, ArrowLeft, ShieldCheck } from "lucide-react";
import { auth } from "../../lib/api";

export default function ForgotPassword() {
    const [isLoading, setIsLoading] = useState(false);
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setMessage("");
        setIsLoading(true);

        try {
            const response = await auth.forgotPassword({ email });
            setMessage(response.data.message);
        } catch (err) {
            setError(err.response?.data?.error || "An error occurred. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen w-full flex bg-[#0A0D14] font-sans text-slate-100">
            <div className="relative w-full flex items-center justify-center p-6 z-10">
                {/* Subtle Ambient Glows */}
                <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                    <div className="absolute -top-[20%] -left-[10%] w-[70%] h-[70%] bg-brand-blue/10 rounded-full blur-[120px] mix-blend-screen opacity-50" />
                    <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-brand-purple/10 rounded-full blur-[100px] mix-blend-screen opacity-50" />
                </div>

                <div className="w-full max-w-[420px] relative z-20">
                    <div className="mb-10 text-center">
                        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-brand-blue/20 to-brand-indigo/10 border border-brand-blue/20 shadow-lg mb-6 backdrop-blur-md">
                            <ShieldCheck className="w-7 h-7 text-brand-blue" />
                        </div>
                        <h1 className="text-3xl font-extrabold tracking-tight text-white mb-3">
                            Forgot Password
                        </h1>
                        <p className="text-slate-400 text-base font-medium">
                            Enter your email and we'll send you a link to reset your password.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {error && (
                            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-medium flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-red-500 flex-shrink-0" />
                                {error}
                            </div>
                        )}
                        {message && (
                            <div className="p-3 rounded-xl bg-green-500/10 border border-green-500/20 text-green-400 text-sm font-medium flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-green-500 flex-shrink-0" />
                                {message}
                            </div>
                        )}

                        <div className="space-y-4">
                            <div className="group space-y-1.5">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">
                                    Email Address
                                </label>
                                <Input
                                    type="email"
                                    placeholder="name@example.com"
                                    required
                                    icon={Mail}
                                    className="h-12 bg-slate-900/50 border-slate-800/80 text-slate-100 rounded-xl text-sm"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                        </div>

                        <Button
                            className="w-full h-12 bg-white hover:bg-slate-100 text-slate-900 font-semibold rounded-xl text-sm mt-2 transition-all duration-300"
                            type="submit"
                            isLoading={isLoading}
                        >
                            Send Reset Link
                        </Button>
                    </form>

                    <div className="mt-8 text-center">
                        <Link to="/login" className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm font-medium group">
                            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                            Back to login
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
