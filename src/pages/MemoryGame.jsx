
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Mic, Eye, HelpCircle, Trophy, RefreshCw } from 'lucide-react';
import Levenshtein from 'fast-levenshtein';

export default function MemoryGame() {
    const navigate = useNavigate();
    const location = useLocation();
    const initialText = location.state?.text || "Practice makes perfect. The more you speak, the better you get.";

    // Split text into words
    const words = useMemo(() => {
        return initialText.replace(/\s+/g, ' ').trim().split(' ').map((word, index) => ({
            id: index,
            text: word,
            cleanText: word.replace(/[^\w]/g, '').toLowerCase()
        }));
    }, [initialText]);

    // Game State
    // wordStatuses: Map of index -> { status: 'correct'|'medium'|'wrong' }
    const [wordStatuses, setWordStatuses] = useState({});

    // revealed is synced for compatibility
    const [revealed, setRevealed] = useState(new Set());

    // Hinted indices (permanent Correct)
    const [hintedIndices, setHintedIndices] = useState(new Set());

    const [isListening, setIsListening] = useState(false);
    const [gameStatus, setGameStatus] = useState('playing'); // playing, won
    const [hintsUsed, setHintsUsed] = useState(0);

    // Recognition
    const recognition = useRef(null);
    // Removed processedWordCount ref as we recalculate fully

    useEffect(() => {
        // Initialize Speech Recognition
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            alert("Browser Anda tidak mendukung Speech Recognition.");
            return;
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognition.current = new SpeechRecognition();
        recognition.current.continuous = true;
        recognition.current.interimResults = true;
        recognition.current.lang = 'en-US';

        recognition.current.onresult = (event) => {
            const transcript = Array.from(event.results)
                .map(r => r[0].transcript)
                .join(' ')
                .toLowerCase();

            calculateStatuses(transcript);
        };

        recognition.current.onerror = (e) => {
            console.error(e);
            setIsListening(false);
        };

        recognition.current.onend = () => {
            if (isListening) {
                try {
                    recognition.current.start();
                } catch (e) {
                    setIsListening(false);
                }
            }
        };

        return () => {
            recognition.current?.stop();
        };

    }, [words, hintedIndices]); // dependencies include hintedIndices to ensure consistency

    const calculateStatuses = (fullTranscript) => {
        const spokenStream = fullTranscript.split(/\s+/).filter(s => s.trim().length > 0);

        const newStatuses = {};
        const newRevealed = new Set();

        // Add hinted words first
        hintedIndices.forEach(idx => {
            newStatuses[idx] = { status: 'correct' };
            newRevealed.add(idx);
        });

        let targetIdx = 0;
        let transcriptIdx = 0;

        while (targetIdx < words.length && transcriptIdx < spokenStream.length) {
            // Skip already hinted words in strict sequence?
            // Usually yes. If word 0 is hinted, we start matching at word 1.
            // But if word 2 is hinted (A B * D), do we match C? Yes.
            // So we just skip if current target is already 'correct' via hint.

            if (newStatuses[targetIdx]?.status === 'correct') {
                targetIdx++;
                continue;
            }

            const targetWord = words[targetIdx];
            const spokenWord = spokenStream[transcriptIdx].replace(/[^\w]/g, ''); // Clean

            if (spokenWord.length < 1) {
                transcriptIdx++;
                continue;
            }

            // checkMatch logic
            const distCurrent = Levenshtein.get(targetWord.cleanText, spokenWord);
            const isExactCurrent = targetWord.cleanText === spokenWord;
            const isMediumCurrent = !isExactCurrent && (distCurrent <= 1 && targetWord.cleanText.length > 2);

            if (isExactCurrent || isMediumCurrent) {
                // Match!
                newStatuses[targetIdx] = { status: isExactCurrent ? 'correct' : 'medium' };
                newRevealed.add(targetIdx);
                targetIdx++;
                transcriptIdx++;
                continue;
            }

            // NO MATCH Current.
            // Check NOISE (Lookahead in Transcript) -> "Uh A" vs "A"
            if (transcriptIdx + 1 < spokenStream.length) {
                const nextSpoken = spokenStream[transcriptIdx + 1].replace(/[^\w]/g, '');
                const distNextSpoken = Levenshtein.get(targetWord.cleanText, nextSpoken);
                const isExactNextSpoken = targetWord.cleanText === nextSpoken;

                if (isExactNextSpoken || (distNextSpoken <= 1 && targetWord.cleanText.length > 2)) {
                    // Next spoken word matches current target!
                    // So current spoken word was NOISE. Ignore it.
                    transcriptIdx++; // Skip noise
                    continue; // Re-eval loop with next spoken word
                }
            }

            // Check SKIP (Lookahead in Target) -> "Accidentally skipped word"
            if (targetIdx + 1 < words.length) {
                const nextTarget = words[targetIdx + 1];
                // Ensure next target isn't hinted already
                if (!newStatuses[targetIdx + 1]) {
                    const distNext = Levenshtein.get(nextTarget.cleanText, spokenWord);
                    const isExactNext = nextTarget.cleanText === spokenWord;

                    if (isExactNext || (distNext <= 1 && nextTarget.cleanText.length > 2)) {
                        // Spoken word matches NEXT target.
                        // Mark CURRENT as Wrong (Skipped).
                        newStatuses[targetIdx] = { status: 'wrong' };
                        newRevealed.add(targetIdx);

                        // Mark NEXT as Correct/Medium
                        newStatuses[targetIdx + 1] = { status: isExactNext ? 'correct' : 'medium' };
                        newRevealed.add(targetIdx + 1);

                        targetIdx += 2;
                        transcriptIdx++;
                        continue;
                    }
                }
            }

            // Fallback: No match found.
            // Mark current as Wrong. 
            // Consumes both (assume attempt failed).
            newStatuses[targetIdx] = { status: 'wrong' };
            newRevealed.add(targetIdx);
            targetIdx++;
            transcriptIdx++;
        }

        setWordStatuses(newStatuses);
        setRevealed(newRevealed);

        if (Object.keys(newStatuses).length === words.length) {
            setGameStatus('won');
            setIsListening(false);
            recognition.current?.stop();
        }
    };

    const toggleListening = () => {
        if (isListening) {
            recognition.current.stop();
            setIsListening(false);
        } else {
            try {
                recognition.current.start();
                setIsListening(true);
            } catch (e) {
                console.error("Start failed", e);
            }
        }
    };

    const useHint = () => {
        // Find FIRST unrevealed index relative to current confirmed words
        // Logic: find first index not in hintedIndices AND not in wordStatuses (or is wrong?)
        // Spec: "clue opens box".
        // It should just mark the next available locked box as Correct.

        let targetIdx = words.findIndex(w => {
            const s = wordStatuses[w.id];
            // If it's already Correct/Medium/Hinted, skip.
            // If it's Wrong, maybe we can hint it to fix it? Yes.
            // So find first that is NOT (Correct or Medium or Hinted).

            if (hintedIndices.has(w.id)) return false;
            if (s?.status === 'correct' || s?.status === 'medium') return false;
            return true;
        });

        if (targetIdx === -1) return;

        setHintedIndices(prev => {
            const next = new Set(prev);
            next.add(targetIdx);
            return next;
        });
        setHintsUsed(h => h + 1);
    };

    const resetGame = () => {
        setRevealed(new Set());
        setWordStatuses({});
        setHintedIndices(new Set());
        setGameStatus('playing');
        setHintsUsed(0);
        setIsListening(false);
        recognition.current?.stop();
    };

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100 font-sans p-6 flex flex-col items-center">
            {/* Nav */}
            <div className="w-full max-w-4xl flex justify-between items-center mb-8">
                <button
                    onClick={() => navigate(-1)}
                    className="p-2 bg-slate-800/50 rounded-full hover:bg-slate-700 transition"
                >
                    <ArrowLeft size={24} />
                </button>
                <div className="flex items-center gap-2">
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-pink-400 to-rose-400 bg-clip-text text-transparent">
                        Latih Daya Ingat
                    </h1>
                </div>
                <button onClick={resetGame} className="p-2 bg-slate-800/50 rounded-full hover:bg-slate-700 transition" title="Reset">
                    <RefreshCw size={24} />
                </button>
            </div>

            {/* Game Content */}
            <div className="w-full max-w-3xl flex-1 flex flex-col items-center justify-center mb-24">

                {gameStatus === 'won' && (
                    <div className="mb-8 text-center bg-slate-800/80 p-6 rounded-2xl border border-slate-600 animate-fade-in-up">
                        <Trophy size={48} className="mx-auto mb-2 text-yellow-400" />
                        <h2 className="text-3xl font-bold mb-2">Hebat!</h2>
                        <p className="text-slate-400">
                            Kamu berhasil mengingat semua kata. <br />
                            <span className="text-xs opacity-50">Clues used: {hintsUsed}</span>
                        </p>
                    </div>
                )}

                <div className="flex flex-wrap gap-2 md:gap-3 justify-center text-xl md:text-3xl leading-relaxed font-medium">
                    {words.map((w) => {
                        const statusObj = wordStatuses[w.id];
                        // Also check hinted
                        const isHinted = hintedIndices.has(w.id);
                        const isRevealed = !!statusObj || isHinted;

                        let colorClass = 'text-slate-100';
                        if (isHinted) colorClass = 'text-green-400';
                        else if (statusObj?.status === 'correct') colorClass = 'text-green-400';
                        else if (statusObj?.status === 'medium') colorClass = 'text-yellow-400';
                        else if (statusObj?.status === 'wrong') colorClass = 'text-red-400';

                        return (
                            <span
                                key={w.id}
                                className={`
                                    transition-all duration-500 rounded px-2 cursor-pointer select-none
                                    ${isRevealed
                                        ? `${colorClass} bg-transparent`
                                        : 'text-transparent bg-slate-800 rounded-lg min-w-[3rem] hover:bg-slate-700'
                                    }
                                `}
                            >
                                {w.text}
                            </span>
                        );
                    })}
                </div>
            </div>

            {/* Controls */}
            <div className="fixed bottom-10 flex items-center gap-6">
                {/* Clue Button */}
                <button
                    onClick={useHint}
                    disabled={gameStatus === 'won'}
                    className="flex flex-col items-center gap-1 text-slate-400 hover:text-yellow-400 transition"
                >
                    <div className="p-4 bg-slate-900 rounded-full border border-slate-700 hover:border-yellow-500/50 hover:bg-yellow-500/10 transition-all">
                        <HelpCircle size={24} />
                    </div>
                    <span className="text-xs font-bold uppercase tracking-wider">Clue</span>
                </button>

                {/* Mic Button */}
                <button
                    onClick={toggleListening}
                    disabled={gameStatus === 'won'}
                    className={`
                        p-6 rounded-full transition-all shadow-xl active:scale-95 border border-slate-700
                        ${isListening
                            ? 'bg-rose-500 hover:bg-rose-400 text-white shadow-rose-500/30 animate-pulse'
                            : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                        }
                    `}
                >
                    <Mic size={32} className={isListening ? "animate-bounce" : ""} />
                </button>

                {/* Peek Button */}
                <button
                    className="flex flex-col items-center gap-1 text-slate-400 hover:text-blue-400 opacity-50 cursor-not-allowed"
                >
                    <div className="p-4 bg-slate-900 rounded-full border border-slate-700">
                        <Eye size={24} />
                    </div>
                    <span className="text-xs font-bold uppercase tracking-wider">Peek</span>
                </button>
            </div>

            <p className="fixed bottom-4 text-xs text-slate-600 font-mono">
                {isListening ? "Listening..." : "Tap Mic to Start"}
            </p>

        </div>
    );
}
