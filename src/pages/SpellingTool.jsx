import { useState, useEffect, useMemo, useCallback } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { parseInput } from '../utils/parser';
import { getTextToSpeak } from '../utils/phonetics';
import { useTTS } from '../hooks/useTTS';
import { InputSection } from '../components/InputSection';
import { ControlPanel } from '../components/ControlPanel';
import { Visualizer } from '../components/Visualizer';
import { SettingsModal } from '../components/SettingsModal';

export default function SpellingTool() {
    const navigate = useNavigate();
    const [inputText, setInputText] = useState('');
    const [activeIndex, setActiveIndex] = useState(null);
    const [rate, setRate] = useState(1.0);
    const [usePhonetics, setUsePhonetics] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);

    // Custom Phonetics
    const [customMap, setCustomMap] = useState({});
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);

    const items = useMemo(() => parseInput(inputText), [inputText]);

    // Handle TTS completion to trigger next item
    const handleItemEnd = useCallback(() => {
        setActiveIndex(current => {
            if (current === null) return null;
            const next = current + 1;
            if (next < items.length) {
                return next;
            } else {
                setIsPlaying(false);
                return null;
            }
        });
    }, [items.length]);

    const { speak, cancel, pause, resume } = useTTS({
        rate,
        lang: 'id-ID',
        onEnd: handleItemEnd
    });

    // Main Playback Loop Effect
    useEffect(() => {
        if (isPlaying && activeIndex !== null && activeIndex < items.length) {
            const item = items[activeIndex];
            const spokenText = getTextToSpeak(item.text, usePhonetics, customMap);
            const textToSpeak = `Nomor ${item.id}. ${spokenText}`;
            speak(textToSpeak);
        }
    }, [activeIndex, isPlaying, usePhonetics, customMap]);

    // Handle Play Button
    const handlePlay = () => {
        if (items.length === 0) return;
        setIsPlaying(true);
        if (activeIndex === null) {
            setActiveIndex(0);
        }
    };

    // Handle Pause Button
    const handlePause = () => {
        setIsPlaying(false);
        pause();
    };

    // Handle Stop Button
    const handleStop = () => {
        setIsPlaying(false);
        cancel();
        setActiveIndex(null);
    };

    // Handle Click on Item
    const handleItemClick = (index) => {
        setActiveIndex(index);
    };

    const handleRateChange = (newRate) => {
        setRate(newRate);
        if (isPlaying && activeIndex !== null) {
            cancel();
            const item = items[activeIndex];
            const spokenText = getTextToSpeak(item.text, usePhonetics, customMap);
            const textToSpeak = `Nomor ${item.id}. ${spokenText}`;
            // In a real scenario we might re-trigger here, but the effect on rate change handles it if we depend on rate
            // or we just let the next effect trigger. 
            // Actually, relying on the below Effect[rate] is enough.
        }
    };

    useEffect(() => {
        if (isPlaying && activeIndex !== null && activeIndex < items.length) {
            const item = items[activeIndex];
            const spokenText = getTextToSpeak(item.text, usePhonetics, customMap);
            const textToSpeak = `Nomor ${item.id}. ${spokenText}`;
            speak(textToSpeak);
        }
    }, [rate]);

    return (
        <div className="min-h-screen bg-slate-900 text-slate-100 font-sans selection:bg-blue-500/30">

            {/* Back Button */}
            <button
                onClick={() => navigate('/')}
                className="fixed top-4 left-4 z-50 p-2 bg-slate-800/50 backdrop-blur-md rounded-full text-slate-400 hover:text-white hover:bg-slate-700 transition-all border border-slate-700/50"
            >
                <ArrowLeft size={24} />
            </button>

            <div className="container mx-auto px-4 py-8 md:py-12">
                <header className="text-center mb-10">
                    <h1 className="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent mb-4">
                        Alat Eja Jawaban
                    </h1>
                    <p className="text-slate-400 max-w-lg mx-auto text-lg leading-relaxed">
                        Masukan kunci jawaban Anda, dan dengarkan pengejaan otomatis dengan kecepatan yang bisa diatur.
                    </p>
                </header>

                <InputSection
                    value={inputText}
                    onChange={setInputText}
                />

                <Visualizer
                    items={items}
                    activeIndex={activeIndex}
                    onItemClick={handleItemClick}
                />

                <ControlPanel
                    isPlaying={isPlaying}
                    onPlay={handlePlay}
                    onPause={handlePause}
                    onStop={handleStop}
                    rate={rate}
                    onRateChange={handleRateChange}
                    usePhonetics={usePhonetics}
                    onTogglePhonetics={() => setUsePhonetics(prev => !prev)}
                    onOpenSettings={() => setIsSettingsOpen(true)}
                />

                <SettingsModal
                    isOpen={isSettingsOpen}
                    onClose={() => setIsSettingsOpen(false)}
                    customMap={customMap}
                    onSave={setCustomMap}
                />
            </div>

            {/* Background Ambience */}
            <div className="fixed top-0 left-0 w-full h-full -z-10 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/10 rounded-full blur-[100px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-500/10 rounded-full blur-[100px]" />
            </div>
        </div>
    );
}
