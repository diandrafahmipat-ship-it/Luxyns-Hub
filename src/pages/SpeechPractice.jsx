
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { ArrowLeft, Play, Pause, Square, Mic, Languages, FastForward, MousePointerClick, Edit2, Check, Loader2, Trophy, RotateCcw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { translateText } from '../utils/translation';
import { analyzeText } from '../utils/textAnalysis';

import Levenshtein from 'fast-levenshtein';

export default function SpeechPractice() {
    const navigate = useNavigate();

    // State for Texts
    const [sourceText, setSourceText] = useState("Good morning everyone. Today I would like to talk about the importance of technology in education. It helps us learn faster and easier.");
    const [targetText, setTargetText] = useState("Selamat pagi semuanya. Hari ini saya ingin berbicara tentang pentingnya teknologi dalam pendidikan. Ini membantu kita belajar lebih cepat dan lebih mudah.");

    // Edit Mode State
    const [isEditing, setIsEditing] = useState(false);
    const [isTranslating, setIsTranslating] = useState(false);

    // Debounce Timer Ref
    const debounceRef = useRef(null);

    const handleSourceChange = (e) => {
        const newText = e.target.value;
        setSourceText(newText);

        if (debounceRef.current) clearTimeout(debounceRef.current);
        setIsTranslating(true);
        debounceRef.current = setTimeout(async () => {
            const translated = await translateText(newText, 'en', 'id');
            setTargetText(translated);
            setIsTranslating(false);
        }, 1000);
    };

    const handleTargetChange = (e) => {
        const newText = e.target.value;
        setTargetText(newText);

        if (debounceRef.current) clearTimeout(debounceRef.current);
        setIsTranslating(true);
        debounceRef.current = setTimeout(async () => {
            const translated = await translateText(newText, 'id', 'en');
            setSourceText(translated);
            setIsTranslating(false);
        }, 1000);
    };

    // State for Playback
    const [isPlaying, setIsPlaying] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const [rate, setRate] = useState(1.0);
    const [pitch, setPitch] = useState(1.0);
    const [voices, setVoices] = useState([]);
    const [selectedVoice, setSelectedVoice] = useState(null);
    const [activeWordIndex, setActiveWordIndex] = useState(-1);

    // Resume Logic Refs
    const lastCharIndex = useRef(0);
    const globalCharOffset = useRef(0);

    // Timer Refs (Only for debouncing translation, no highlight timers in this version)

    // Selection Play State
    const [selection, setSelection] = useState(null);

    // Speech Recognition State
    const [isListening, setIsListening] = useState(false);
    const [wordStatuses, setWordStatuses] = useState({});

    // Refs
    const synth = useRef(window.speechSynthesis);
    const recognition = useRef(null);

    // -- LOGIC: Text Analysis --
    const sourceData = useMemo(() => analyzeText(sourceText), [sourceText]);
    const targetData = useMemo(() => analyzeText(targetText), [targetText]);

    // Derived Logic: Calculate Target Highlight
    const targetActiveIndex = useMemo(() => {
        if (activeWordIndex === -1) return -1;
        if (!sourceData?.sentences?.length || !targetData?.sentences?.length) return -1;

        const sourceSentIdx = sourceData.sentences.findIndex(s =>
            activeWordIndex >= s.start && activeWordIndex <= s.end
        );

        if (sourceSentIdx === -1) return -1;

        const sourceSent = sourceData.sentences[sourceSentIdx];
        if (!sourceSent) return -1;

        const progressInSent = activeWordIndex - sourceSent.start;
        const ratio = sourceSent.count > 1 ? progressInSent / (sourceSent.count - 1) : 0;

        const targetSentIdx = Math.min(sourceSentIdx, targetData.sentences.length - 1);
        if (targetSentIdx < 0) return -1;

        const targetSent = targetData.sentences[targetSentIdx];
        if (!targetSent) return -1;

        const targetOffset = Math.round(ratio * (targetSent.count - 1));
        const targetIndex = targetSent.start + targetOffset;

        return targetIndex;
    }, [activeWordIndex, sourceData, targetData]);


    // -- LOGIC: Speech Recognition --
    useEffect(() => {
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            console.warn("Browser does not support Speech Recognition");
            return;
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognition.current = new SpeechRecognition();
        recognition.current.continuous = true;
        recognition.current.interimResults = true;
        recognition.current.lang = 'en-US';

        recognition.current.onresult = (event) => {
            const spokenText = Array.from(event.results)
                .map(r => r[0].transcript)
                .join(' ')
                .toLowerCase()
                .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "")
                .trim();

            const spokenWords = spokenText.split(/\s+/);
            const targetWords = sourceData.words;

            const newStatuses = {};
            let spokenIdx = 0;
            let targetIdx = 0;

            while (targetIdx < targetWords.length && spokenIdx < spokenWords.length) {
                const targetWord = targetWords[targetIdx].text.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "");
                const spokenWord = spokenWords[spokenIdx].toLowerCase();

                if (targetWord === spokenWord) {
                    newStatuses[targetWords[targetIdx].wordIndex] = { status: 'correct', score: 1 };
                    targetIdx++;
                    spokenIdx++;
                    continue;
                }

                const dist = Levenshtein.get(targetWord, spokenWord);
                if (dist <= 2 || (targetWord.length > 5 && dist <= 3)) {
                    newStatuses[targetWords[targetIdx].wordIndex] = { status: 'medium', score: 0.5 };
                    targetIdx++;
                    spokenIdx++;
                    continue;
                }

                newStatuses[targetWords[targetIdx].wordIndex] = { status: 'wrong', score: 0 };
                targetIdx++;
                spokenIdx++;
            }
            setWordStatuses(newStatuses);
        };

        recognition.current.onerror = (event) => { /* console.error(event) */ };
    }, [sourceData]);

    const toggleListening = () => {
        if (isListening) {
            recognition.current.stop();
            setIsListening(false);
        } else {
            setWordStatuses({});
            recognition.current.start();
            setIsListening(true);
        }
    };

    useEffect(() => {
        setWordStatuses({});
        lastCharIndex.current = 0;
        setIsPaused(false);
        stopAll();
    }, [sourceText]);


    // -- LOGIC: TTS --

    useEffect(() => {
        const loadVoices = () => {
            const vs = synth.current.getVoices();
            setVoices(vs);
            const defaultVoice = vs.find(v => v.lang === 'en-US' && (v.name.includes('Google') || v.name.includes('Microsoft'))) || vs.find(v => v.lang.startsWith('en'));
            if (defaultVoice && !selectedVoice) setSelectedVoice(defaultVoice);
        };
        loadVoices();
        if (window.speechSynthesis.onvoiceschanged !== undefined) {
            window.speechSynthesis.onvoiceschanged = loadVoices;
        }
    }, [selectedVoice]);

    const handleVoiceChange = (e) => {
        stopAll();
        const voice = voices.find(v => v.name === e.target.value);
        setSelectedVoice(voice);
    };

    const stopAll = () => {
        synth.current.cancel();
        setIsPlaying(false);
        setIsPaused(false);
        lastCharIndex.current = 0;
        setActiveWordIndex(-1);
    };

    const speak = (textToSpeak = sourceText, isSelection = false, offset = 0) => {
        synth.current.cancel();

        const relevantWords = sourceData.words.filter(w => w.index >= offset);

        setTimeout(() => {
            globalCharOffset.current = offset;

            const utterance = new SpeechSynthesisUtterance(textToSpeak);
            // GC Protection: Critical for avoiding the "stop after few seconds" bug
            window._currentUtterance = utterance;

            if (selectedVoice) {
                utterance.voice = selectedVoice;
                utterance.lang = selectedVoice.lang;
            }
            utterance.rate = rate;
            utterance.pitch = pitch;

            utterance.onstart = () => {
                setIsPlaying(true);
                // We rely purely on events now. No initial guess.
                // If the voice doesn't fire events (Windows default), highlight won't move.
                // This is the intended "stable" behavior requested to be reverted to.
            };

            utterance.onboundary = (event) => {
                // Strictly use real events
                if (typeof event.charIndex === 'number') {
                    const trueIndex = offset + event.charIndex;
                    lastCharIndex.current = trueIndex;

                    // Find the word corresponding to this char index
                    // Robust "closest" logic with a small tolerance for misalignment
                    let closestWord = null;
                    let minDiff = Infinity;

                    for (let w of sourceData.words) {
                        const dist = Math.abs(w.index - trueIndex);
                        if (dist < minDiff) {
                            minDiff = dist;
                            closestWord = w;
                        }
                    }

                    // High tolerance (20 chars) because checking "closest" is usually safe 
                    // unless jumping sentences, but single-utterance prevents that.
                    // Reduced to 15 for safety.
                    if (closestWord && minDiff < 15) {
                        setActiveWordIndex(closestWord.wordIndex);
                    }
                }
            };

            utterance.onend = () => {
                setIsPlaying(false);
                setIsPaused(false);
                setActiveWordIndex(-1);
                lastCharIndex.current = 0;
                window._currentUtterance = null;
            };

            utterance.onerror = (e) => {
                // Ignore expected interruptions/cancellations
                if (e.error === 'interrupted' || e.error === 'canceled') {
                    setIsPlaying(false);
                    return;
                }
                console.error("TTS Error", e);
                setIsPlaying(false);
                window._currentUtterance = null;
            };

            synth.current.speak(utterance);
        }, 50); // Small 50ms delay to ensure cancel processing
    };

    const handlePlayFull = () => {
        if (isPlaying) {
            // PAUSE
            synth.current.cancel();
            setIsPlaying(false);
            setIsPaused(true);
        } else {
            // PLAY or RESUME
            // Smart Resume Check
            if (isPaused && lastCharIndex.current > 0 && lastCharIndex.current < sourceText.length - 5) {
                const resumeIndex = lastCharIndex.current;
                const remainingText = sourceText.slice(resumeIndex);
                speak(remainingText, false, resumeIndex);
                setIsPaused(false);
            } else {
                lastCharIndex.current = 0;
                speak(sourceText, false, 0);
                setIsPaused(false);
            }
        }
    };

    const handleReset = () => {
        stopAll();
        setTimeout(() => {
            speak(sourceText, false, 0);
        }, 100);
    };

    const handleStop = () => {
        stopAll();
    };

    const handlePlaySelection = () => {
        if (selection) {
            synth.current.cancel();
            const u = new SpeechSynthesisUtterance(selection.text);
            if (selectedVoice) u.voice = selectedVoice;
            u.rate = rate;
            u.pitch = pitch;
            synth.current.speak(u);
            setSelection(null);
        }
    };

    useEffect(() => {
        const handleSelectionChange = () => {
            const sel = window.getSelection();
            if (sel && sel.toString().trim().length > 0) {
                setSelection({ text: sel.toString() });
            } else {
                setSelection(null);
            }
        };



        document.addEventListener('selectionchange', handleSelectionChange);


        return () => document.removeEventListener('selectionchange', handleSelectionChange);
    }, []);


    return (
        <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-yellow-500/30">
            {/* Navigation */}
            <button
                onClick={() => navigate('/')}
                className="fixed top-4 left-4 z-50 p-2 bg-slate-800/50 backdrop-blur-md rounded-full text-slate-400 hover:text-white hover:bg-slate-700 transition-all border border-slate-700/50"
            >
                <ArrowLeft size={24} />
            </button>

            <div className="container mx-auto px-4 py-8 md:py-12 max-w-6xl">
                <header className="text-center mb-10 relative">
                    <div className="absolute top-0 right-0 hidden md:block">
                        <button
                            onClick={() => setIsEditing(!isEditing)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold text-sm transition-all ${isEditing
                                ? 'bg-green-500/10 text-green-400 hover:bg-green-500/20 border border-green-500/30'
                                : 'bg-slate-800 hover:bg-slate-700 text-slate-400 border border-slate-700'
                                }`}
                        >
                            {isEditing ? <><Check size={16} /> Selesai</> : <><Edit2 size={16} /> Edit Teks</>}
                        </button>
                    </div>

                    <h1 className="text-3xl md:text-4xl font-extrabold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">
                        Speech Practice
                    </h1>
                    <p className="text-slate-400 text-sm mb-6">
                        Latih pelafalan dan pemahaman bahasa Inggris Anda secara interaktif.
                    </p>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 mb-6 px-4 sm:px-0">
                        <button
                            onClick={() => navigate('/fill-blanks', { state: { text: sourceText } })}
                            className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white rounded-xl sm:rounded-full font-bold shadow-lg shadow-indigo-500/30 transition-all active:scale-95 text-sm sm:text-base"
                        >
                            <FastForward size={18} />
                            Puzzle Kata
                        </button>
                        <button
                            onClick={() => navigate('/memory-game', { state: { text: sourceText } })}
                            className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 text-white rounded-xl sm:rounded-full font-bold shadow-lg shadow-pink-500/30 transition-all active:scale-95 text-sm sm:text-base"
                        >
                            <Trophy size={18} />
                            Latih Daya Ingat
                        </button>
                    </div>
                    <div className="md:hidden flex justify-center">
                        <button
                            onClick={() => setIsEditing(!isEditing)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold text-sm transition-all ${isEditing
                                ? 'bg-green-500/10 text-green-400 hover:bg-green-500/20 border border-green-500/30'
                                : 'bg-slate-800 hover:bg-slate-700 text-slate-400 border border-slate-700'
                                }`}
                        >
                            {isEditing ? <><Check size={16} /> Selesai</> : <><Edit2 size={16} /> Edit Teks</>}
                        </button>
                    </div>
                </header>

                {/* Main Content Split View */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-24">

                    {/* LEFT: SOURCE (English) */}
                    <div className="bg-slate-900/50 border border-slate-700 rounded-2xl p-6 relative group flex flex-col h-[500px]">
                        <div className="flex items-center justify-between mb-4 flex-shrink-0">
                            <div className="flex items-center gap-2 text-purple-400 text-sm font-bold uppercase tracking-wider">
                                <Languages size={16} />
                                English (Source)
                            </div>
                        </div>

                        {/* Display Area */}
                        {isEditing ? (
                            <textarea
                                value={sourceText}
                                onChange={handleSourceChange}
                                className="flex-1 w-full bg-slate-800/50 p-4 rounded-xl text-slate-200 resize-none focus:outline-none focus:ring-2 focus:ring-purple-500/50 placeholder:text-slate-600"
                                placeholder="Type English here..."
                            />
                        ) : (
                            <div className="prose prose-invert max-w-none text-lg leading-relaxed text-slate-300 font-medium whitespace-pre-wrap flex-1 overflow-y-auto custom-scrollbar">
                                {sourceData.segments.map((segment, i) => {
                                    if (segment.type === 'text') return <span key={i}>{segment.text}</span>;

                                    const isActive = activeWordIndex === segment.wordIndex;
                                    const statusObj = wordStatuses[segment.wordIndex];
                                    let statusClass = '';

                                    if (statusObj) {
                                        if (statusObj.status === 'correct') statusClass = 'text-green-400 bg-green-500/10 border-b-2 border-green-500/50';
                                        else if (statusObj.status === 'medium') statusClass = 'text-yellow-400 bg-yellow-500/10 border-b-2 border-yellow-500/50';
                                        else if (statusObj.status === 'wrong') statusClass = 'text-red-400 bg-red-500/10 border-b-2 border-red-500/50 decoration-wavy line-through decoration-red-500/50';
                                    }

                                    return (
                                        <span
                                            key={i}
                                            className={`transition-colors duration-75 rounded px-0.5 mx-0.5 cursor-text ${isActive ? 'bg-purple-500/30 text-purple-200 shadow-[0_0_10px_rgba(168,85,247,0.3)]' : ''
                                                } ${statusClass} ${!isActive && !statusClass ? 'hover:bg-slate-800' : ''}`}
                                        >
                                            {segment.text}
                                        </span>
                                    );
                                })}
                            </div>
                        )}

                        <AnimatePresence>
                            {!isEditing && selection && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    className="fixed bottom-[350px] right-4 z-50 md:absolute md:bottom-4 md:right-4 md:z-10"
                                >
                                    <button
                                        onClick={handlePlaySelection}
                                        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-full font-bold shadow-lg shadow-purple-600/30 transition-all active:scale-95 border-2 border-white/20 backdrop-blur-sm"
                                    >
                                        <MousePointerClick size={18} />
                                        Baca Seleksi
                                    </button>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* RIGHT: TARGET */}
                    <div className="bg-slate-900/50 border border-slate-700 rounded-2xl p-6 flex flex-col h-[500px]">
                        <div className="flex items-center justify-between mb-4 flex-shrink-0">
                            <div className="flex items-center gap-2 text-green-400 text-sm font-bold uppercase tracking-wider">
                                <Languages size={16} />
                                Indonesia (Arti)
                            </div>
                            {isTranslating && (
                                <div className="flex items-center gap-2 text-xs text-slate-500 animate-pulse">
                                    <Loader2 size={12} className="animate-spin" />
                                    Translating...
                                </div>
                            )}
                        </div>

                        {isEditing ? (
                            <textarea
                                value={targetText}
                                onChange={handleTargetChange}
                                className="flex-1 w-full bg-slate-800/50 p-4 rounded-xl text-slate-200 resize-none focus:outline-none focus:ring-2 focus:ring-green-500/50 placeholder:text-slate-600"
                                placeholder="Ketiak Bahasa Indonesia di sini..."
                            />
                        ) : (
                            <div className="prose prose-invert max-w-none text-lg leading-relaxed text-slate-400 flex-1 overflow-y-auto custom-scrollbar whitespace-pre-wrap">
                                {targetData.segments.map((segment, i) => {
                                    if (segment.type === 'text') return <span key={i}>{segment.text}</span>;
                                    const isSyncActive = targetActiveIndex === segment.wordIndex;
                                    return (
                                        <span
                                            key={i}
                                            className={`transition-colors duration-300 rounded px-0.5 mx-0.5 ${isSyncActive
                                                ? 'bg-orange-500/30 text-orange-200 shadow-[0_0_10px_rgba(249,115,22,0.3)]'
                                                : ''
                                                }`}
                                        >
                                            {segment.text}
                                        </span>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>

                {/* Bottom Controls */}
                <div className="fixed bottom-0 left-0 right-0 p-6 bg-slate-950/80 backdrop-blur-xl border-t border-slate-800 z-40">
                    <div className="max-w-3xl mx-auto flex flex-col gap-4">
                        <div className="flex flex-col md:flex-row items-center gap-4 px-4 justify-center">
                            <div className="relative w-full md:w-64">
                                <select
                                    value={selectedVoice ? selectedVoice.name : ''}
                                    onChange={handleVoiceChange}
                                    className="w-full bg-slate-800 text-slate-300 text-sm rounded-lg px-3 py-2 border border-slate-700 focus:outline-none focus:border-purple-500 appearance-none cursor-pointer"
                                >
                                    <option value="" disabled>Pilih Suara (Voice)</option>
                                    {voices.filter(v => v.lang.startsWith('en')).map((v) => {
                                        const label = v.name.replace(/Google|Microsoft/g, '').trim();
                                        const isBroken = ['US English', 'UK English Female', 'UK English Male'].includes(v.name);
                                        return (
                                            <option key={v.name} value={v.name}>
                                                {label} ({v.lang}) {isBroken ? '(No Highlight)' : ''}
                                            </option>
                                        );
                                    })}
                                </select>
                            </div>

                            <div className="flex items-center gap-2 w-full md:w-auto">
                                <span className="text-xs font-bold text-slate-500 w-12 uppercase">Speed</span>
                                <input
                                    type="range"
                                    min="0.5"
                                    max="2.0"
                                    step="0.1"
                                    value={rate}
                                    onChange={(e) => setRate(parseFloat(e.target.value))}
                                    className="w-24 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-500"
                                />
                                <span className="text-slate-400 text-xs font-mono w-8">{rate}x</span>
                            </div>

                            <div className="flex items-center gap-2 w-full md:w-auto">
                                <span className="text-xs font-bold text-slate-500 w-12 uppercase">Pitch</span>
                                <input
                                    type="range"
                                    min="0.5"
                                    max="2.0"
                                    step="0.1"
                                    value={pitch}
                                    onChange={(e) => setPitch(parseFloat(e.target.value))}
                                    className="w-24 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-500"
                                />
                                <span className="text-slate-400 text-xs font-mono w-8">{pitch}</span>
                            </div>
                        </div>

                        <div className="flex items-center justify-center gap-6">
                            <button
                                onClick={handleStop}
                                className="p-4 bg-slate-800 hover:bg-slate-700 text-slate-400 rounded-full transition-all active:scale-95"
                                title="Stop"
                            >
                                <Square size={20} fill="currentColor" />
                            </button>

                            <button
                                onClick={handleReset}
                                className="p-4 bg-slate-800 hover:bg-slate-700 text-yellow-500 rounded-full transition-all active:scale-95"
                                title="Restart"
                            >
                                <RotateCcw size={20} />
                            </button>

                            <button
                                onClick={handlePlayFull}
                                className={`p-6 rounded-full transition-all shadow-xl active:scale-95 ${isPlaying
                                    ? 'bg-amber-500 hover:bg-amber-400 text-black shadow-amber-500/20'
                                    : 'bg-purple-600 hover:bg-purple-500 text-white shadow-purple-600/20'
                                    }`}
                            >
                                {isPlaying ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" className="ml-1" />}
                            </button>

                            <button
                                onClick={toggleListening}
                                className={`p-4 rounded-full transition-all active:scale-95 ${isListening
                                    ? 'bg-red-500/20 text-red-500 animate-pulse border border-red-500/50'
                                    : 'bg-slate-800 hover:bg-slate-700 text-slate-400'
                                    }`}
                            >
                                <Mic size={20} className={isListening ? "animate-bounce" : ""} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
