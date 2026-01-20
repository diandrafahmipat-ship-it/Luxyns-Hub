import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function ToolCard({ title, description, icon: Icon, path, color, index }) {
    const navigate = useNavigate();

    return (
        <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1, duration: 0.5 }}
            whileHover={{ y: -5, scale: 1.02 }}
            onClick={() => navigate(path)}
            className="group relative overflow-hidden bg-slate-800/50 backdrop-blur-md border border-slate-700/50 rounded-2xl p-6 cursor-pointer transition-all hover:bg-slate-800 hover:border-slate-600 hover:shadow-2xl hover:shadow-blue-500/10"
        >
            {/* Gradient Background Effect */}
            <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl ${color} opacity-10 blur-3xl rounded-full translate-x-10 translate-y-[-10] group-hover:opacity-20 transition-opacity`} />

            <div className="relative z-10">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center text-white mb-4 shadow-lg`}>
                    <Icon size={24} />
                </div>

                <h3 className="text-xl font-bold text-slate-100 mb-2 group-hover:text-blue-200 transition-colors">
                    {title}
                </h3>

                <p className="text-slate-400 text-sm mb-6 leading-relaxed">
                    {description}
                </p>

                <div className="flex items-center gap-2 text-sm font-medium text-blue-400 group-hover:text-blue-300 transition-colors">
                    Buka Alat
                    <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </div>
            </div>
        </motion.div>
    );
}
