import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import Button from "../../components/common/Button";
import { ArrowRight, ShieldCheck, PlayCircle, Star, FileCheck } from "lucide-react";

export default function HeroModern() {
    return (
        <section className="relative min-h-screen flex items-center overflow-hidden bg-[#0c0f16] text-white">
            {/* Full Bleed Background Image with Parallax & Dark Overlay */}
            <div className="absolute inset-0 z-0 overflow-hidden">
                <motion.div
                    initial={{ scale: 1.1 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 10, ease: "easeOut" }}
                    className="absolute inset-0"
                >
                    <img
                        src="/luxury_hero_bg.png"
                        alt="Luxury Smart Home at Twilight"
                        className="w-full h-full object-cover object-center"
                    />
                </motion.div>
                {/* Advanced Gradient Overlay for text readability */}
                <div className="absolute inset-0 bg-gradient-to-r from-[#0c0f16] via-[#0c0f16]/80 to-transparent z-10"></div>
                <div className="absolute inset-0 bg-gradient-to-t from-[#0c0f16] via-transparent to-transparent z-10"></div>
            </div>

            <div className="container mx-auto px-6 lg:px-16 relative z-20 pt-20 pb-16">
                <div className="grid lg:grid-cols-12 gap-12 items-center">

                    {/* Left Typography & CTA content */}
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className="lg:col-span-7 xl:col-span-6 max-w-3xl"
                    >
                        <div className="inline-flex items-center rounded-full border border-brand-blue/30 bg-brand-blue/10 px-5 py-2 text-sm font-bold text-brand-blue mb-8 backdrop-blur-md shadow-[0_0_15px_rgba(59,130,246,0.2)]">
                            <ShieldCheck className="mr-2 h-5 w-5 text-brand-blue" />
                            Trusted by 5,000+ Global Keralites
                        </div>

                        <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight mb-6 leading-[1.1]">
                            Protect Your Home <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-blue via-brand-indigo to-white">
                                From Miles Away
                            </span>
                        </h1>

                        <p className="text-xl md:text-2xl text-gray-300 mb-10 leading-relaxed font-light">
                            The definitive property management and geo-verified inspection service in Kerala. Absolute peace of mind, delivered digitally.
                        </p>

                        <div className="flex flex-col sm:flex-row gap-5">
                            <Link to="/login">
                                <Button size="lg" className="rounded-xl px-10 py-7 text-lg bg-gradient-to-r from-brand-blue to-brand-indigo hover:from-brand-indigo hover:to-brand-purple border-none shadow-2xl shadow-brand-blue/30 w-full sm:w-auto font-bold sheen-wrapper group transition-all duration-300">
                                    <span className="relative z-10 flex items-center">
                                        Secure Your Property <ArrowRight className="ml-2 h-6 w-6 group-hover:translate-x-1.5 transition-transform" />
                                    </span>
                                </Button>
                            </Link>
                            <Link to="#demo">
                                <Button variant="outline" size="lg" className="rounded-xl px-8 py-7 text-lg border-white/20 text-white bg-white/5 hover:bg-white/10 backdrop-blur-md w-full sm:w-auto font-medium transition-all duration-300 glass-panel">
                                    <PlayCircle className="mr-2 h-6 w-6" /> See How It Works
                                </Button>
                            </Link>
                        </div>

                        {/* Social Proof */}
                        <div className="mt-14 flex items-center gap-5">
                            <div className="flex -space-x-4">
                                {[1, 2, 3, 4].map(i => (
                                    <div key={i} className={`w-12 h-12 rounded-full border-2 border-[#0c0f16] flex items-center justify-center text-sm font-bold shadow-lg ${i === 1 ? 'bg-blue-600' : i === 2 ? 'bg-indigo-600' : i === 3 ? 'bg-purple-600' : 'bg-emerald-600'
                                        }`}>
                                        U{i}
                                    </div>
                                ))}
                            </div>
                            <div>
                                <div className="flex items-center gap-1 text-yellow-400 mb-1">
                                    {[1, 2, 3, 4, 5].map(star => <Star key={star} className="w-4 h-4 fill-current" />)}
                                </div>
                                <p className="text-sm text-gray-400 font-medium">4.9/5 Average Rating from 500+ Reviews</p>
                            </div>
                        </div>
                    </motion.div>

                    {/* Right Floating UI Elements (Glass Panels) */}
                    <div className="hidden lg:block lg:col-span-5 xl:col-span-6 relative h-full min-h-[500px]">

                        {/* Main Floating Status Card */}
                        <motion.div
                            initial={{ opacity: 0, x: 50 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 1, delay: 0.5, type: "spring" }}
                            className="absolute right-0 lg:-right-4 xl:right-0 top-12 lg:top-8 xl:top-16 w-72 lg:w-80 glass-panel p-6 rounded-2xl animate-float-slow z-20"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <span className="text-xs font-bold uppercase tracking-widest text-brand-blue">Live Status</span>
                                <span className="flex h-3 w-3 relative">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                                </span>
                            </div>
                            <div className="flex items-center gap-4 mb-4">
                                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-brand-blue to-brand-purple flex items-center justify-center shadow-inner pt-1 shrink-0">
                                    <ShieldCheck className="w-6 h-6 text-white" />
                                </div>
                                <div>
                                    <h4 className="font-bold text-white text-lg leading-tight">Villa Serena</h4>
                                    <p className="text-sm text-gray-400">Kochi, Kerala</p>
                                </div>
                            </div>
                            <div className="space-y-3">
                                <div className="flex justify-between items-center text-sm border-b border-white/10 pb-2">
                                    <span className="text-gray-400">Environment</span>
                                    <span className="text-white font-medium">Secure</span>
                                </div>
                                <div className="flex justify-between items-center text-sm border-b border-white/10 pb-2">
                                    <span className="text-gray-400">Last Checked</span>
                                    <span className="text-white font-medium">10 mins ago</span>
                                </div>
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-gray-400">Agent</span>
                                    <span className="text-brand-blue font-bold">Verified ✓</span>
                                </div>
                            </div>
                        </motion.div>

                        {/* Secondary Floating Element */}
                        <motion.div
                            initial={{ opacity: 0, y: 50 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 1, delay: 0.8 }}
                            className="absolute right-12 lg:right-6 xl:right-16 bottom-8 lg:bottom-4 xl:bottom-12 w-60 lg:w-64 glass-panel p-4 lg:p-5 rounded-2xl border-brand-blue/20 z-10"
                            style={{ animation: "floatSlow 8s infinite alternate-reverse ease-in-out" }}
                        >
                            <div className="flex gap-4 items-start">
                                <div className="bg-brand-blue/20 p-2 lg:p-3 rounded-xl border border-brand-blue/30 text-brand-blue shrink-0">
                                    <FileCheck className="w-5 h-5 lg:w-6 lg:h-6" />
                                </div>
                                <div>
                                    <p className="text-white font-bold leading-tight mb-2 text-sm lg:text-base">Weekly Report Ready</p>
                                    <div className="w-full bg-white/10 rounded-full h-1.5">
                                        <div className="bg-gradient-to-r from-brand-blue to-brand-indigo h-1.5 rounded-full w-full"></div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                    </div>
                </div>
            </div>

            {/* Bottom Gradient Fade */}
            <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-[#0c0f16] to-transparent z-10 pointer-events-none"></div>
        </section>
    );
}
