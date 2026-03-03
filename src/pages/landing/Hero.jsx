import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import Button from "../../components/common/Button";
import { ArrowRight, ShieldCheck, MapPin } from "lucide-react";

export default function Hero() {
    return (
        <section className="relative overflow-hidden bg-white pt-16 pb-32">
            {/* Background gradients */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 opacity-30">
                <div className="absolute -top-[10%] -left-[10%] w-96 h-96 rounded-full bg-blue-400 blur-3xl mix-blend-multiply filter opacity-70 animate-blob"></div>
                <div className="absolute top-[20%] -right-[10%] w-96 h-96 rounded-full bg-indigo-400 blur-3xl mix-blend-multiply filter opacity-70 animate-blob animation-delay-2000"></div>
                <div className="absolute -bottom-[20%] left-[20%] w-96 h-96 rounded-full bg-purple-400 blur-3xl mix-blend-multiply filter opacity-70 animate-blob animation-delay-4000"></div>
            </div>

            <div className="container mx-auto px-4 relative z-10 text-center">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <div className="inline-flex items-center rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-sm font-medium text-blue-600 mb-6">
                        <ShieldCheck className="mr-2 h-4 w-4" />
                        Trusted by 500+ NRI Families
                    </div>
                    <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-gray-900 mb-6">
                        Secure Property Management <br />
                        <span className="text-blue-600">While You Are Away</span>
                    </h1>
                    <p className="mt-4 text-xl text-gray-600 max-w-2xl mx-auto mb-10">
                        HomeGuard Kerala provides geo-verified inspections, evidence-based reporting, and peace of mind for NRI homeowners. We are your eyes and ears on the ground.
                    </p>
                    <div className="flex justify-center gap-4">
                        <Link to="/login">
                            <Button size="lg" className="rounded-full px-8">
                                Get Started <ArrowRight className="ml-2 h-5 w-5" />
                            </Button>
                        </Link>
                        <Link to="#features">
                            <Button variant="outline" size="lg" className="rounded-full px-8">
                                See How It Works
                            </Button>
                        </Link>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
