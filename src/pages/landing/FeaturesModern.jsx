import { motion } from "framer-motion";
import { MapPin, FileCheck, Shield, Clock, ArrowUpRight } from "lucide-react";

const features = [
    {
        title: "GPS Verification",
        description: "Inspections only unlock when agents are physically at your property coordinates.",
        icon: MapPin,
        gradient: "from-blue-500 to-cyan-400",
        delay: 0.1
    },
    {
        title: "HD Evidence",
        description: "High-resolution photos and videos captured directly through our secure app.",
        icon: FileCheck,
        gradient: "from-emerald-400 to-teal-500",
        delay: 0.2
    },
    {
        title: "Vetted Inspectors",
        description: "Every agent undergoes rigorous background checks and training modules.",
        icon: Shield,
        gradient: "from-violet-500 to-purple-500",
        delay: 0.3
    },
    {
        title: "Real-Time Alerts",
        description: "Get notified instantly when a report is submitted or an issue is flagged.",
        icon: Clock,
        gradient: "from-orange-500 to-red-500",
        delay: 0.4
    },
];

export default function FeaturesModern() {
    return (
        <section className="py-32 bg-[#0c0f16] relative overflow-hidden">
            {/* Soft background ambient lights */}
            <div className="absolute top-1/4 left-0 w-[500px] h-[500px] bg-brand-blue/10 rounded-full blur-[120px] pointer-events-none" />
            <div className="absolute bottom-1/4 right-0 w-[500px] h-[500px] bg-brand-purple/10 rounded-full blur-[120px] pointer-events-none" />

            {/* Top Separator line */}
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>

            <div className="container mx-auto px-6 lg:px-16 relative z-10">
                <div className="text-center mb-24">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: "-100px" }}
                        transition={{ duration: 0.7 }}
                    >
                        <h2 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-white mb-6">
                            Why Global Indians Trust <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-blue to-brand-indigo">HomeGuard</span>
                        </h2>
                        <p className="text-xl text-gray-400 max-w-3xl mx-auto font-light leading-relaxed">
                            Traditional property management is opaque. We bring unprecedented transparency, military-grade security, and cutting-edge technology to the forefront.
                        </p>
                    </motion.div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {features.map((feature, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 40 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: "-50px" }}
                            transition={{ delay: feature.delay, duration: 0.6, type: "spring", stiffness: 50 }}
                        >
                            <div className="group relative h-full">
                                {/* Hover Glow Effect */}
                                <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-20 rounded-3xl transition-opacity duration-500 blur-xl pointer-events-none`}></div>

                                <div className="relative h-full glass-panel rounded-3xl p-8 border border-white/5 transition-all duration-500 hover:-translate-y-2 hover:border-white/20 bg-gradient-to-b from-white/[0.03] to-transparent overflow-hidden">

                                    {/* Icon Container with internal glowing gradient */}
                                    <div className="relative w-16 h-16 rounded-2xl mb-8 flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform duration-500">
                                        <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-20 rounded-2xl`}></div>
                                        <div className={`absolute inset-[1px] bg-[#0c0f16] rounded-[15px]`}></div>
                                        <feature.icon className={`relative h-8 w-8 text-transparent bg-clip-text bg-gradient-to-br ${feature.gradient} drop-shadow-[0_0_8px_rgba(255,255,255,0.3)]`} style={{ stroke: 'url(#gradient-' + index + ')' }} />

                                        {/* SVG Gradients for Icons (Trick to make lucide icons gradient) */}
                                        <svg width="0" height="0">
                                            <linearGradient id={`gradient-${index}`} x1="100%" y1="100%" x2="0%" y2="0%">
                                                <stop stopColor={feature.gradient.includes('blue') ? '#3b82f6' : feature.gradient.includes('emerald') ? '#34d399' : feature.gradient.includes('violet') ? '#8b5cf6' : '#f97316'} offset="0%" />
                                                <stop stopColor={feature.gradient.includes('cyan') ? '#22d3ee' : feature.gradient.includes('teal') ? '#14b8a6' : feature.gradient.includes('purple') ? '#d946ef' : '#ef4444'} offset="100%" />
                                            </linearGradient>
                                        </svg>
                                    </div>

                                    <h3 className="text-2xl font-bold text-white mb-4 transition-colors">
                                        {feature.title}
                                    </h3>

                                    <p className="text-gray-400 font-light leading-relaxed mb-8">
                                        {feature.description}
                                    </p>

                                    <div className="absolute bottom-8 left-8 flex items-center text-sm font-bold text-gray-500 group-hover:text-white transition-colors cursor-pointer">
                                        Discover more <ArrowUpRight className="ml-1.5 h-4 w-4 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
