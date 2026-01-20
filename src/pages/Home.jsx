import React, { useState, useEffect } from 'react';
import { ToolCard } from '../components/ToolCard';
import { Type, Wrench, Sparkles, Mic } from 'lucide-react';
import luxynsLogo from '../assets/luxyns-logo.png';
import { motion, AnimatePresence } from 'framer-motion';

export default function Home() {
    const [showIntro, setShowIntro] = useState(true);

    useEffect(() => {
        const timer = setTimeout(() => {
            setShowIntro(false);
        }, 3200); // Intro duration (slightly longer for full animation)
        return () => clearTimeout(timer);
    }, []);

    const tools = [
        {
            title: "Alat Eja Jawaban",
            description: "Bacakan kunci jawaban pilihan ganda secara otomatis dengan kontrol suara lengkap.",
            icon: Type,
            path: "/alat-eja",
            color: "from-blue-500 to-cyan-500"
        },
        {
            title: "Speech Practice",
            description: "Latih pelafalan dialog Inggris dengan pelacakan teks realtime dan translasi.",
            icon: Mic,
            path: "/speech-practice",
            color: "from-purple-500 to-pink-500"
        },
        {
            title: "Coming Soon",
            description: "Alat produktivitas baru sedang dalam pengembangan.",
            icon: Wrench,
            path: "#",
            color: "from-purple-500 to-pink-500"
        },
    ];

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-blue-500/30 overflow-hidden relative flex flex-col">

            <AnimatePresence>
                {showIntro && (
                    <motion.div
                        key="intro-overlay"
                        initial={{ opacity: 1 }}
                        exit={{ opacity: 0, scale: 1.1, filter: "blur(20px)" }}
                        transition={{ duration: 0.8, ease: "easeInOut" }}
                        className="fixed inset-0 z-50 bg-slate-950 flex flex-col items-center justify-center cursor-default"
                        onClick={() => setShowIntro(false)} // Allow skip
                    >
                        <div className="flex flex-col items-center">
                            {/* Floating/Breathing Animation Container */}
                            <motion.div
                                animate={{
                                    y: [0, -15, 0],
                                    filter: ["drop-shadow(0 0 20px rgba(168,85,247,0.4))", "drop-shadow(0 0 50px rgba(168,85,247,0.7))", "drop-shadow(0 0 20px rgba(168,85,247,0.4))"]
                                }}
                                transition={{
                                    duration: 4,
                                    repeat: Infinity,
                                    ease: "easeInOut"
                                }}
                            >
                                {/* Entrance Animation */}
                                <motion.img
                                    src={luxynsLogo}
                                    alt="Luxyns Hub"
                                    initial={{ scale: 0.5, opacity: 0, rotate: -10 }}
                                    animate={{ scale: 1, opacity: 1, rotate: 0 }}
                                    transition={{
                                        type: "spring",
                                        stiffness: 120,
                                        damping: 15,
                                        duration: 1.5
                                    }}
                                    className="w-32 h-32 md:w-48 md:h-48 mb-8"
                                />
                            </motion.div>

                            {/* Text Reveal Animation */}
                            <div className="overflow-hidden mb-4">
                                <motion.h1
                                    className="text-4xl md:text-6xl font-black bg-gradient-to-r from-purple-400 via-pink-400 to-rose-400 bg-clip-text text-transparent p-1"
                                    initial={{ y: 100, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    transition={{
                                        delay: 0.5,
                                        duration: 0.8,
                                        ease: [0.33, 1, 0.68, 1] // Custom refined bezier
                                    }}
                                >
                                    Luxyns Hub
                                </motion.h1>
                            </div>

                            {/* Staggered Badges */}
                            <motion.div
                                className="flex flex-col items-center gap-3 text-slate-400 font-mono text-sm"
                                initial="hidden"
                                animate="visible"
                                variants={{
                                    hidden: { opacity: 0 },
                                    visible: {
                                        opacity: 1,
                                        transition: {
                                            staggerChildren: 0.3,
                                            delayChildren: 1.2
                                        }
                                    }
                                }}
                            >
                                <motion.span
                                    variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0 } }}
                                    className="bg-slate-900 border border-slate-700/50 px-4 py-1.5 rounded-full text-xs tracking-wider uppercase text-purple-300 shadow-[0_0_15px_rgba(168,85,247,0.15)]"
                                >
                                    Website Under Development
                                </motion.span>
                                <motion.span
                                    variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0 } }}
                                    className="text-slate-500 font-medium"
                                >
                                    Created by Diandra F.
                                </motion.span>
                            </motion.div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Main Content (Revealed after intro) */}
            {!showIntro && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="flex-1 flex flex-col"
                >
                    {/* Hero Section */}
                    <div className="container mx-auto px-4 py-20 relative z-10 flex-1">
                        <div className="text-center max-w-2xl mx-auto mb-20 flex flex-col items-center">

                            <img
                                src={luxynsLogo}
                                alt="Luxyns Hub Logo"
                                className="w-32 h-32 md:w-40 md:h-40 mb-8 drop-shadow-[0_0_30px_rgba(139,92,246,0.3)] animate-fade-in-up"
                            />

                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold uppercase tracking-wider mb-6 animate-fade-in-up delay-100">
                                <Sparkles size={12} />
                                Produktivitas Tools
                            </div>

                            <h1 className="text-5xl md:text-7xl font-black mb-6 tracking-tight animate-fade-in-up delay-200">
                                <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-rose-400 bg-clip-text text-transparent">
                                    Luxyns Hub
                                </span>
                            </h1>

                            <p className="text-slate-400 text-lg leading-relaxed animate-fade-in-up delay-300">
                                Platform terintegrasi untuk berbagai alat produktivitas dan eksperimen interaktif yang dikembangkan dengan teknologi web modern.
                            </p>
                        </div>

                        {/* Tool Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto animate-fade-in-up delay-500">
                            {tools.map((tool, index) => (
                                <ToolCard key={index} {...tool} index={index} />
                            ))}
                        </div>
                    </div>

                    {/* Footer */}
                    <footer className="w-full border-t border-slate-800/50 bg-slate-950/50 backdrop-blur-sm relative z-20">
                        <div className="container mx-auto px-4 py-8 flex flex-col md:flex-row items-center justify-center gap-4">
                            <div className="text-slate-500 text-sm">
                                &copy; {new Date().getFullYear()} <span className="text-slate-300 font-medium">Diandra F.</span> | Luxyns Hub. All rights reserved.
                            </div>
                        </div>
                    </footer>
                </motion.div>
            )}

            {/* Decorative Background */}
            <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-0">
                <div className="absolute top-[-20%] left-[20%] w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-[120px] mix-blend-screen animate-pulse-slow" />
                <div className="absolute bottom-[-10%] right-[10%] w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[120px] mix-blend-screen" />
            </div>
        </div>
    );
}
