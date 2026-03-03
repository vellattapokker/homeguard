import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../../components/common/Card";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import { User, Mail, Phone, Lock, ShieldCheck, ArrowRight, IdCard } from "lucide-react";
import { auth } from "../../lib/api";

export default function Register() {
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");
    const [role, setRole] = useState("owner");
    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
        aadhaar: ""
    });
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        setIsLoading(true);
        try {
            const response = await auth.register({
                firstName: formData.firstName,
                lastName: formData.lastName,
                email: formData.email,
                phone: formData.phone,
                password: formData.password,
                role,
                aadhaar: role === 'inspector' ? formData.aadhaar : null
            });

            if (response.status === 201) {
                setSuccessMessage(response.data.message);
                setFormData({
                    firstName: "", lastName: "", email: "", phone: "", password: "", confirmPassword: "", aadhaar: ""
                });
                return;
            }

            const { token, user } = response.data;

            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));

            if (user.role === 'owner') navigate('/owner');
            else if (user.role === 'inspector') navigate('/inspector');
        } catch (err) {
            setError(err.response?.data?.error || "Registration failed");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="h-screen w-full flex bg-[#0c0f16] overflow-hidden">
            {/* Left Column - Form */}
            <div className="relative w-full lg:w-[60%] flex items-center justify-center p-6 lg:p-12 overflow-hidden mesh-gradient">
                {/* Animated background blobs */}
                <div className="absolute top-[-20%] left-[-10%] w-[70%] h-[70%] bg-blue-600/10 rounded-full blur-[120px] animate-blob opacity-60" />
                <div className="absolute bottom-[-20%] right-[-10%] w-[70%] h-[70%] bg-purple-600/10 rounded-full blur-[120px] animate-blob opacity-60" style={{ animationDelay: '-3s' }} />

                <div className="w-full max-w-xl relative z-10">
                    <div className="mb-6 text-center lg:text-left">
                        <div className="inline-flex w-12 h-12 bg-gradient-to-br from-brand-blue/20 to-brand-indigo/10 rounded-2xl items-center justify-center mb-4 border border-brand-blue/30 shadow-lg">
                            <ShieldCheck className="w-6 h-6 text-brand-blue" />
                        </div>
                        <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-br from-white via-white to-white/60 mb-2">
                            Create Account
                        </h1>
                        <p className="text-gray-400 text-base">
                            Experience professional property security
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Role Selection */}
                        <div className="flex bg-white/5 p-1 rounded-xl border border-white/10 mb-2 shadow-inner">
                            {['owner', 'inspector'].map((r) => (
                                <button
                                    key={r}
                                    type="button"
                                    onClick={() => setRole(r)}
                                    className={`flex-1 capitalize text-sm py-2 rounded-lg font-bold transition-all duration-500 ${role === r
                                        ? 'bg-gradient-to-r from-brand-blue via-brand-indigo to-brand-indigo text-white shadow-lg shadow-brand-blue/30'
                                        : 'text-gray-500 hover:text-white'
                                        }`}
                                >
                                    {r}
                                </button>
                            ))}
                        </div>

                        {error && (
                            <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-400 text-sm font-medium text-center animate-shake">
                                {error}
                            </div>
                        )}

                        {successMessage && (
                            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium text-center animate-in fade-in slide-in-from-top-2">
                                <ShieldCheck className="w-6 h-6 mx-auto mb-2 text-emerald-400" />
                                {successMessage}
                                <Link to="/login" className="block mt-3 text-white font-bold hover:text-emerald-300 underline underline-offset-4">
                                    Return to Login
                                </Link>
                            </div>
                        )}

                        {!successMessage && (
                            <>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="group space-y-1">
                                        <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1 transition-colors group-focus-within:text-brand-blue">First Name</label>
                                        <Input name="firstName" placeholder="John" required icon={User} className="h-10 bg-white/5 border-white/10 focus:border-brand-blue/50 focus:bg-white/10 text-white transition-all duration-300 rounded-xl" value={formData.firstName} onChange={handleChange} />
                                    </div>
                                    <div className="group space-y-1">
                                        <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1 transition-colors group-focus-within:text-brand-blue">Last Name</label>
                                        <Input name="lastName" placeholder="Doe" required className="h-10 bg-white/5 border-white/10 focus:border-brand-blue/50 focus:bg-white/10 text-white transition-all duration-300 rounded-xl pl-4" value={formData.lastName} onChange={handleChange} />
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1 group-focus-within:text-brand-blue">Email & Phone</label>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="group">
                                            <Input name="email" type="email" placeholder="john@email.com" required icon={Mail} className="h-10 bg-white/5 border-white/10 focus:border-brand-blue/50 focus:bg-white/10 text-white transition-all duration-300 rounded-xl" value={formData.email} onChange={handleChange} />
                                        </div>
                                        <div className="group">
                                            <Input name="phone" type="tel" placeholder="+91..." required icon={Phone} className="h-10 bg-white/5 border-white/10 focus:border-brand-blue/50 focus:bg-white/10 text-white transition-all duration-300 rounded-xl" value={formData.phone} onChange={handleChange} />
                                        </div>
                                    </div>
                                </div>

                                {role === 'inspector' && (
                                    <div className="group space-y-1 animate-in fade-in slide-in-from-top-4 duration-500">
                                        <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1 transition-colors group-focus-within:text-brand-blue">Identity Verification</label>
                                        <Input
                                            name="aadhaar"
                                            placeholder="1234 5678 9012"
                                            required
                                            icon={IdCard}
                                            className="h-10 bg-white/5 border-white/10 focus:border-brand-blue/50 focus:bg-white/10 text-white transition-all duration-300 rounded-xl"
                                            value={formData.aadhaar || ''}
                                            onChange={handleChange}
                                        />
                                    </div>
                                )}

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="group space-y-1">
                                        <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1 transition-colors group-focus-within:text-brand-blue">Password</label>
                                        <Input name="password" type="password" placeholder="••••••••" required icon={Lock} className="h-10 bg-white/5 border-white/10 focus:border-brand-blue/50 focus:bg-white/10 text-white transition-all duration-300 rounded-xl" value={formData.password} onChange={handleChange} />
                                    </div>
                                    <div className="group space-y-1">
                                        <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1 transition-colors group-focus-within:text-brand-blue">Confirm</label>
                                        <Input name="confirmPassword" type="password" placeholder="••••••••" required className="h-10 bg-white/5 border-white/10 focus:border-brand-blue/50 focus:bg-white/10 text-white transition-all duration-300 rounded-xl pl-4" value={formData.confirmPassword} onChange={handleChange} />
                                    </div>
                                </div>

                                <Button
                                    className="w-full h-12 bg-gradient-to-r from-brand-blue via-brand-indigo to-brand-indigo hover:from-brand-indigo hover:to-brand-purple text-white border-none shadow-xl shadow-brand-blue/25 transition-all duration-500 group rounded-xl text-base font-bold sheen-wrapper mt-4"
                                    type="submit"
                                    isLoading={isLoading}
                                >
                                    <span className="relative z-10 flex items-center justify-center">
                                        Create Account
                                        <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1.5 transition-transform" />
                                    </span>
                                </Button>
                            </>
                        )}
                    </form>

                    <div className="mt-6 text-center lg:text-left text-sm">
                        <span className="text-gray-400">Already a member?</span>
                        <Link to="/login" className="ml-2 text-brand-blue hover:text-white font-extrabold transition-colors">
                            Sign in
                        </Link>
                    </div>
                </div>
            </div>

            {/* Right Column - Image & Info */}
            <div className="hidden lg:block relative w-[40%] overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-[#0c0f16] to-transparent z-10 w-32" />
                <div className="absolute inset-0 bg-brand-indigo/10 z-0 mix-blend-overlay" />
                <img
                    src="/register-bg.png"
                    alt="Premium architectural interior"
                    className="absolute inset-0 w-full h-full object-cover object-center scale-105 transition-transform duration-[20s] hover:scale-100 ease-out"
                />

                {/* Overlay Cards */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] z-20 space-y-6">
                    {[
                        { title: "Secure Onboarding", desc: "Identity verification powered by advanced AI and manual checks." },
                        { title: "Verified Network", desc: "Gain access to Kerala's most trusted network of inspectors." }
                    ].map((item, i) => (
                        <div key={i} className="glass p-6 rounded-2xl border-white/10 transform transition-transform hover:-translate-y-1">
                            <div className="flex items-start">
                                <div className="w-8 h-8 rounded-full bg-brand-blue/20 flex items-center justify-center mr-4 mt-1">
                                    <div className="w-2.5 h-2.5 rounded-full bg-brand-blue shadow-[0_0_10px_rgba(59,130,246,0.5)]" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-white mb-2">{item.title}</h3>
                                    <p className="text-sm text-gray-400 leading-relaxed">{item.desc}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
