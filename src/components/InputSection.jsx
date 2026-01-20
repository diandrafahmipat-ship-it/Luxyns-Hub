import React from 'react';

export function InputSection({ value, onChange }) {
    return (
        <div className="w-full max-w-2xl mx-auto mb-8 p-6 bg-slate-800/50 backdrop-blur-md rounded-2xl border border-slate-700 shadow-xl">
            <h2 className="text-xl font-semibold mb-3 text-slate-200">Input Kunci Jawaban</h2>
            <textarea
                className="w-full h-40 bg-slate-900/50 text-slate-100 p-4 rounded-xl border border-slate-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/50 outline-none transition-all resize-none font-mono text-base placeholder:text-slate-600"
                placeholder={`Contoh:\n1. Ayam\n2. Bebek\n\nAtau:\nAyam, Bebek, Cicak`}
                value={value}
                onChange={(e) => onChange(e.target.value)}
            />
        </div>
    );
}
