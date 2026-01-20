import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Save, RotateCcw } from 'lucide-react';
import { PHONETIC_MAP } from '../utils/phonetics';

export function SettingsModal({ isOpen, onClose, customMap, onSave }) {
    const [localMap, setLocalMap] = useState(customMap || {});

    // Reset local state when modal opens
    useEffect(() => {
        if (isOpen) {
            setLocalMap(customMap || {});
        }
    }, [isOpen, customMap]);

    const handleChange = (letter, value) => {
        setLocalMap(prev => ({
            ...prev,
            [letter]: value
        }));
    };

    const handleSave = () => {
        onSave(localMap);
        onClose();
    };

    const handleReset = () => {
        // Reset to empty object (which means falling back to default PHONETIC_MAP in logic)
        // OR reset inputs to show default values?
        // Let's reset inputs to be empty (implying default).
        setLocalMap({});
    };

    // Helper to get current value (either custom or default)
    const getValue = (letter) => {
        if (localMap[letter] !== undefined) return localMap[letter];
        return PHONETIC_MAP[letter];
    };

    // Helper check if modified
    const isModified = (letter) => {
        return localMap[letter] !== undefined && localMap[letter] !== PHONETIC_MAP[letter];
    }

    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split('');

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm"
                    />

                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="bg-slate-800 border border-slate-700 w-full max-w-lg max-h-[80vh] rounded-2xl flex flex-col shadow-2xl z-10 overflow-hidden"
                    >
                        {/* Header */}
                        <div className="p-4 border-b border-slate-700 flex justify-between items-center bg-slate-800">
                            <h2 className="text-xl font-bold text-slate-100">Pengaturan Ejaan</h2>
                            <button
                                onClick={onClose}
                                className="p-2 hover:bg-slate-700 rounded-full transition-colors text-slate-400 hover:text-white"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Scrollable Content */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
                            <p className="text-sm text-slate-400 mb-4 bg-slate-900/50 p-3 rounded-lg border border-slate-700/50">
                                Ketik kata pengganti untuk setiap huruf. Kosongkan untuk menggunakan default.
                            </p>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {alphabet.map(letter => (
                                    <div key={letter} className="flex items-center gap-3 p-2 rounded-lg bg-slate-900/30 border border-slate-700/30 focus-within:border-blue-500/50 focus-within:bg-slate-900/80 transition-all">
                                        <div className="w-8 h-8 rounded bg-slate-700 flex items-center justify-center font-bold text-slate-300">
                                            {letter}
                                        </div>
                                        <input
                                            type="text"
                                            value={localMap[letter] !== undefined ? localMap[letter] : ''}
                                            placeholder={PHONETIC_MAP[letter]}
                                            onChange={(e) => handleChange(letter, e.target.value)}
                                            className={`bg-transparent outline-none w-full text-sm font-medium ${isModified(letter) ? 'text-blue-300' : 'text-slate-200'}`}
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="p-4 border-t border-slate-700 bg-slate-800 flex justify-between items-center">
                            <button
                                onClick={handleReset}
                                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-700/50 rounded-lg transition-colors"
                            >
                                <RotateCcw size={16} />
                                Reset Default
                            </button>

                            <button
                                onClick={handleSave}
                                className="flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-lg shadow-lg shadow-blue-600/20 active:scale-95 transition-all"
                            >
                                <Save size={18} />
                                Simpan
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
