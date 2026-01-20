import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export function Visualizer({ items, activeIndex, onItemClick }) {
    const activeRef = useRef(null);

    // Auto-scroll to active item
    useEffect(() => {
        if (activeRef.current) {
            activeRef.current.scrollIntoView({
                behavior: 'smooth',
                block: 'center',
            });
        }
    }, [activeIndex]);

    return (
        <div className="w-full max-w-2xl mx-auto pb-40 px-4">
            <div className="space-y-3">
                <AnimatePresence>
                    {items.map((item, index) => {
                        const isActive = index === activeIndex;
                        return (
                            <motion.div
                                key={`${item.id}-${index}`}
                                layout
                                onClick={() => onItemClick(index)} // Explicit connection
                                initial={{ opacity: 0, y: 20 }}
                                whileHover={{ scale: 1.02, backgroundColor: isActive ? 'rgba(59, 130, 246, 0.4)' : 'rgba(30, 41, 59, 0.8)' }}
                                whileTap={{ scale: 0.98 }}
                                animate={{
                                    opacity: 1,
                                    y: 0,
                                    scale: isActive ? 1.05 : 1,
                                    backgroundColor: isActive ? 'rgba(59, 130, 246, 0.4)' : 'rgba(30, 41, 59, 0.6)',
                                    borderColor: isActive ? 'rgba(59, 130, 246, 0.8)' : 'rgba(51, 65, 85, 0.5)'
                                }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                                ref={isActive ? activeRef : null}
                                className={`p-4 rounded-xl border flex items-center justify-between backdrop-blur-md transition-colors cursor-pointer relative z-0 hover:z-10 ${isActive ? 'shadow-blue-500/20 shadow-xl' : 'hover:bg-slate-800/80 border-slate-700/50'
                                    }`}
                                style={{ cursor: 'pointer', pointerEvents: 'auto' }}
                            >
                                <div className="flex items-center gap-4 pointer-events-none">
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg transition-colors ${isActive ? 'bg-blue-500 text-white shadow-lg shadow-blue-400/50' : 'bg-slate-700 text-slate-400'
                                        }`}>
                                        {item.id}
                                    </div>
                                    <span className={`text-xl font-medium transition-colors select-none ${isActive ? 'text-white' : 'text-slate-300'}`}>
                                        {item.text}
                                    </span>
                                </div>

                                {isActive && (
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        className="w-3 h-3 rounded-full bg-blue-400 shadow-[0_0_15px_rgba(96,165,250,1)] pointer-events-none"
                                    />
                                )}
                            </motion.div>
                        );
                    })}
                </AnimatePresence>

                {items.length === 0 && (
                    <div className="text-center text-slate-500 py-10">
                        Belum ada data. Masukan kunci jawaban di atas.
                    </div>
                )}
            </div>
        </div>
    );
}
