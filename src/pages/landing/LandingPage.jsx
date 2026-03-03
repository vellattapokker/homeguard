import HeroModern from "./HeroModern";
import FeaturesModern from "./FeaturesModern";

export default function LandingPage() {
    return (
        <div className="flex flex-col min-h-screen bg-[#0c0f16]">
            <HeroModern />
            <FeaturesModern />
            {/* Additional sections like HowItWorks, Pricing, Footer can be added here */}
            <footer className="bg-[#0c0f16] border-t border-white/5 py-12 relative z-10">
                <div className="container mx-auto px-4 text-center text-gray-500 text-sm">
                    <p>&copy; 2024 HomeGuard Kerala. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
}
