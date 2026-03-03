import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/common/Card";
import { MapPin, FileCheck, Shield, Clock } from "lucide-react";

const features = [
    {
        title: "Geo-Verified Inspections",
        description: "Our GeoShield engine ensures inspectors are physically present at your property using GPS enforcement.",
        icon: MapPin,
        color: "text-blue-600",
        bg: "bg-blue-100",
    },
    {
        title: "Evidence-Based Reports",
        description: "Get detailed reports with timestamped photos, videos, and structured notes for complete transparency.",
        icon: FileCheck,
        color: "text-green-600",
        bg: "bg-green-100",
    },
    {
        title: "Trusted Agents",
        description: "All our field inspectors are background-verified and trained to deliver professional service.",
        icon: Shield,
        color: "text-indigo-600",
        bg: "bg-indigo-100",
    },
    {
        title: "Timely Updates",
        description: "Schedule regular health checks and receive instant notifications when reports are ready.",
        icon: Clock,
        color: "text-orange-600",
        bg: "bg-orange-100",
    },
];

export default function Features() {
    return (
        <section className="py-24 bg-gray-50">
            <div className="container mx-auto px-4">
                <div className="text-center mb-16">
                    <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl mb-4">
                        Why Choose HomeGuard?
                    </h2>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                        We solve the problem of remote property management with technology and trust.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {features.map((feature, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1, duration: 0.5 }}
                        >
                            <Card className="h-full border-none shadow-md hover:shadow-lg transition-shadow">
                                <CardHeader>
                                    <div className={`w-12 h-12 rounded-lg ${feature.bg} flex items-center justify-center mb-4`}>
                                        <feature.icon className={`h-6 w-6 ${feature.color}`} />
                                    </div>
                                    <CardTitle className="text-xl">{feature.title}</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-gray-600">{feature.description}</p>
                                </CardContent>
                            </Card>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
