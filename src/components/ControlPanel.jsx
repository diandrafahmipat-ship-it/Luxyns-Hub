import React from 'react';
import { Play, Pause, Square, FastForward, Settings } from 'lucide-react';

export function ControlPanel({
    isPlaying,
    onPlay,
    onPause,
    onStop,
    rate,
    onRateChange,
    usePhonetics,
    onTogglePhonetics,
    onOpenSettings
}) {
    return (
        <div className="fixed bottom-0 left-0 right-0 p-6 bg-slate-900/80 backdrop-blur-xl border-t border-slate-800 z-50 flex flex-col md:flex-row items-center justify-between gap-6 max-w-4xl mx-auto rounded-t-3xl shadow-2xl">

            {/* Playback Controls */}
            <div className="flex items-center gap-4">
                {isPlaying ? (
                    <button
                        onClick={onPause}
                        className="p-4 bg-amber-500 hover:bg-amber-400 text-slate-900 rounded-full transition-all shadow-lg shadow-amber-500/20 active:scale-95"
                    >
                        <Pause size={32} fill="currentColor" />
                    </button>
                ) : (
                    <button
                        onClick={onPlay}
                        className="p-4 bg-blue-500 hover:bg-blue-400 text-white rounded-full transition-all shadow-lg shadow-blue-500/20 active:scale-95"
                    >
                        <Play size={32} fill="currentColor" className="ml-1" />
                    </button>
                )}

                <button
                    onClick={onStop}
                    className="p-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-full transition-all active:scale-95"
                >
                    <Square size={24} fill="currentColor" />
                </button>

                <div className="w-px h-8 bg-slate-700 mx-2" />

                <button
                    onClick={onOpenSettings}
                    className="p-3 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-full transition-all active:scale-95"
                    title="Pengaturan Ejaan"
                >
                    <Settings size={24} />
                </button>
            </div>

            {/* Speed Control & Phonetic Toggle */}
            <div className="flex flex-col gap-4 w-full md:w-64">
                {/* Phonetic Toggle */}
                <div className="flex items-center justify-between p-2 bg-slate-800 rounded-lg border border-slate-700">
                    <span className="text-sm text-slate-400 font-medium ml-1">Mode Eja</span>
                    <button
                        onClick={onTogglePhonetics}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-slate-900 ${usePhonetics ? 'bg-blue-600' : 'bg-slate-600'
                            }`}
                    >
                        <span
                            className={`${usePhonetics ? 'translate-x-6' : 'translate-x-1'
                                } inline-block h-4 w-4 transform rounded-full bg-white transition-transform`}
                        />
                    </button>
                </div>

                {/* Speed Slider */}
                <div className="flex flex-col gap-2">
                    <div className="flex justify-between text-sm text-slate-400 font-medium">
                        <span>Kecepatan</span>
                        <span>{rate}x</span>
                    </div>
                    <input
                        type="range"
                        min="0.5"
                        max="2.5"
                        step="0.1"
                        value={rate}
                        onChange={(e) => onRateChange(parseFloat(e.target.value))}
                        className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                    />
                </div>
            </div>
        </div>
    );
}
