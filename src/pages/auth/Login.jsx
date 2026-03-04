import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import { Lock, Mail, ArrowRight, ShieldCheck, Sparkles } from "lucide-react";
import { auth } from "../../lib/api";

export default function Login() {
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");
        setIsLoading(true);

        try {
            const { token, user } = await auth.login(formData).then(res => res.data);

            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));

            if (user.role === 'owner') navigate('/owner');
            else if (user.role === 'inspector') navigate('/inspector');
            else if (user.role === 'admin') navigate('/admin');
        } catch (err) {
            setError(err.response?.data?.error || "Login failed");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen w-full flex bg-[#0A0D14] font-sans selection:bg-brand-blue/30 selection:text-brand-blue-50 text-slate-100">
            {/* Left Column - Form Section */}
            <div className="relative w-full lg:w-1/2 flex items-center justify-center p-6 lg:p-12 xl:p-24 z-10 overflow-hidden">
                {/* Subtle Ambient Glows */}
                <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                    <div className="absolute -top-[20%] -left-[10%] w-[70%] h-[70%] bg-brand-blue/10 rounded-full blur-[120px] mix-blend-screen opacity-50" />
                    <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-brand-purple/10 rounded-full blur-[100px] mix-blend-screen opacity-50" />
                </div>

                <div className="w-full max-w-[420px] relative z-20">
                    <div className="mb-10 text-center lg:text-left">
                        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-brand-blue/20 to-brand-indigo/10 border border-brand-blue/20 shadow-lg shadow-brand-blue/10 mb-6 group hover:scale-105 transition-all duration-500 ring-1 ring-white/5 backdrop-blur-md">
                            <ShieldCheck className="w-7 h-7 text-brand-blue group-hover:text-white transition-colors duration-500 drop-shadow-md" />
                        </div>
                        <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-white via-slate-200 to-slate-400 mb-3 drop-shadow-sm">
                            Welcome back
                        </h1>
                        <p className="text-slate-400 text-base font-medium">
                            Enter your credentials to access your account.
                        </p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-6">
                        {error && (
                            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-medium flex items-center gap-2 animate-shake">
                                <span className="w-1.5 h-1.5 rounded-full bg-red-500 flex-shrink-0 animate-pulse" />
                                {error}
                            </div>
                        )}

                        <div className="space-y-4">
                            <div className="group space-y-1.5">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1 transition-colors group-focus-within:text-brand-blue flex items-center gap-1.5">
                                    Email Address
                                </label>
                                <Input
                                    name="email"
                                    type="email"
                                    placeholder="name@example.com"
                                    required
                                    icon={Mail}
                                    className="h-12 bg-slate-900/50 border-slate-800/80 focus:border-brand-blue/50 focus:bg-slate-900/80 focus:ring-1 focus:ring-brand-blue/50 text-slate-100 placeholder:text-slate-500 transition-all duration-300 rounded-xl text-sm shadow-inner"
                                    value={formData.email}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="group space-y-1.5">
                                <div className="flex justify-between items-center ml-1">
                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest transition-colors group-focus-within:text-brand-blue">
                                        Password
                                    </label>
                                    <Link to="/forgot-password" title="Forgot Password?" className="text-xs font-semibold text-brand-blue hover:text-brand-blue-400 transition-colors">
                                        Forgot Password?
                                    </Link>
                                </div>
                                <Input
                                    name="password"
                                    type="password"
                                    placeholder="••••••••"
                                    required
                                    icon={Lock}
                                    className="h-12 bg-slate-900/50 border-slate-800/80 focus:border-brand-blue/50 focus:bg-slate-900/80 focus:ring-1 focus:ring-brand-blue/50 text-slate-100 placeholder:text-slate-500 transition-all duration-300 rounded-xl text-sm shadow-inner"
                                    value={formData.password}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <Button
                            className="w-full h-12 bg-gradient-to-r from-brand-blue to-brand-indigo hover:from-brand-indigo hover:to-brand-purple text-white border-none shadow-[0_0_40px_-10px_rgba(59,130,246,0.3)] transition-all duration-500 group rounded-xl text-sm font-bold mt-2 flex items-center justify-center overflow-hidden relative"
                            type="submit"
                            isLoading={isLoading}
                        >
                            <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full group-hover:animate-[sheen_1.5s_infinite] skew-x-12" />
                            <span className="relative z-10 flex items-center justify-center gap-2">
                                Sign In
                                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                            </span>
                        </Button>
                    </form>

                    <div className="mt-8 text-center text-sm font-medium">
                        <span className="text-slate-500">New around here?</span>
                        <Link to="/register" className="ml-1.5 text-white hover:text-brand-blue transition-colors relative after:content-[''] after:absolute after:-bottom-0.5 after:left-0 after:w-full after:h-[2px] after:bg-brand-blue after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-300 after:origin-left">
                            Create an account
                        </Link>
                    </div>
                </div>
            </div>

            {/* Right Column - Premium Showcase */}
            <div className="hidden lg:flex relative w-1/2 overflow-hidden bg-slate-950 items-center justify-center p-12 lg:p-16 xl:p-24">
                {/* Complex image overlay system */}
                <div className="absolute inset-0 z-0">
                    <img
                        src="/auth-bg.png"
                        alt="HomeGuard Property"
                        className="absolute inset-0 w-full h-full object-cover object-center scale-105 motion-safe:animate-[floatSlow_20s_ease-in-out_infinite_alternate] opacity-40 mix-blend-luminosity"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#0A0D14] via-[#0A0D14]/80 to-transparent z-10" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0A0D14] via-transparent to-transparent z-10 opacity-90" />
                    <div className="absolute inset-0 bg-brand-blue/10 mix-blend-color z-20" />
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(10,13,20,0.8)_100%)] z-20" />
                </div>

                {/* Floating Glass Testimonial Card */}
                <div className="relative z-30 w-full max-w-lg glass-panel p-8 lg:p-10 rounded-3xl border border-white/10 shadow-2xl backdrop-blur-xl transform translate-y-4 hover:translate-y-0 transition-all duration-700 bg-white/[0.03]">

                    <div className="absolute -top-5 -right-5 w-24 h-24 bg-brand-purple/20 blur-2xl rounded-full" />
                    <div className="absolute -bottom-5 -left-5 w-24 h-24 bg-brand-blue/20 blur-2xl rounded-full" />

                    <div className="relative z-10">
                        <div className="flex gap-1.5 mb-8">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <Sparkles key={star} className="w-5 h-5 text-yellow-400/90 fill-yellow-400/90 drop-shadow-[0_0_8px_rgba(250,204,21,0.5)]" />
                            ))}
                        </div>

                        <p className="text-slate-200 text-xl lg:text-2xl font-medium leading-relaxed mb-10 tracking-wide">
                            "HomeGuard Kerala has completely transformed how we manage property inspections. The platform is incredibly secure, wildly intuitive, and gives us total peace of mind every single day."
                        </p>

                        <div className="flex items-center gap-5">
                            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-brand-blue to-brand-purple flex items-center justify-center text-white font-bold text-xl shadow-lg ring-2 ring-white/20 relative overflow-hidden group-hover:scale-105 transition-transform">
                                <div className="absolute inset-0 bg-white/20 opacity-0 hover:opacity-100 transition-opacity" />
                                A
                            </div>
                            <div>
                                <p className="text-white font-bold text-lg tracking-tight">Arun K.</p>
                                <p className="text-brand-blue text-sm font-medium">Property Owner, Kochi</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
