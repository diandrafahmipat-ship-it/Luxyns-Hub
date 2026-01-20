
import React, { useState, useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, RefreshCw, CheckCircle, HelpCircle, Trophy } from 'lucide-react';
import { motion, Reorder } from 'framer-motion';

export default function FillBlanksGame() {
    const navigate = useNavigate();
    const location = useLocation();

    // Get text passed from previous page, or default
    const initialText = location.state?.text || "Technology helps us learn faster and easier.";

    const [score, setScore] = useState(0);
    const [gameState, setGameState] = useState('playing'); // playing, finished
    const [droppedItems, setDroppedItems] = useState({}); // { slotIndex: word }

    // Prepare Game Logic
    const gameData = useMemo(() => {
        // Simple tokenization
        const words = initialText.split(/\s+/);
        // Determine which indices to blank out (e.g., every 3rd word, or random 30%)
        const blankIndices = [];
        const wordsToGuess = [];

        words.forEach((word, idx) => {
            // Logic: Filter out short words or symbols?
            const cleanWord = word.replace(/[^\w]/g, '');
            if (cleanWord.length > 3 && Math.random() > 0.6) { // 40% chance of being a blank if length > 3
                blankIndices.push(idx);
                wordsToGuess.push({ id: `word-${idx}`, word: cleanWord, originalWord: word, index: idx });
            }
        });

        // Ensure at least one blank
        if (blankIndices.length === 0 && words.length > 0) {
            const idx = Math.floor(Math.random() * words.length);
            blankIndices.push(idx);
            wordsToGuess.push({ id: `word-${idx}`, word: words[idx].replace(/[^\w]/g, ''), originalWord: words[idx], index: idx });
        }

        // Shuffle options
        const options = [...wordsToGuess].sort(() => Math.random() - 0.5);

        return {
            allWords: words,
            blankIndices: new Set(blankIndices),
            options: options,
            totalBlanks: blankIndices.length
        };
    }, [initialText]);

    const [availableOptions, setAvailableOptions] = useState([]);

    useEffect(() => {
        setAvailableOptions(gameData.options);
    }, [gameData]);

    const handleDragEnd = (event, info, word) => {
        // Find if we dropped over a slot
        // Use elementsFromPoint to find all elements at the coordinates
        const elements = document.elementsFromPoint(info.point.x, info.point.y);

        // Find the slot element within the elements found
        const slotElement = elements.find(el => el.closest('[data-slot-index]'))?.closest('[data-slot-index]');

        if (slotElement) {
            const slotIndex = parseInt(slotElement.getAttribute('data-slot-index'));

            // Check if slot is empty or handled
            setDroppedItems(prev => ({
                ...prev,
                [slotIndex]: word
            }));

            // Remove from pool (update this logic as needed)
            setAvailableOptions(prev => prev.filter(o => o.id !== word.id));

            if (droppedItems[slotIndex]) {
                setAvailableOptions(prev => [...prev, droppedItems[slotIndex]]);
            }
        }
    };

    const checkAnswers = () => {
        let correctCount = 0;
        gameData.blankIndices.forEach((idx) => {
            const dropped = droppedItems[idx];
            if (dropped && dropped.word === gameData.allWords[idx].replace(/[^\w]/g, '')) {
                correctCount++;
            }
        });

        const finalScore = Math.round((correctCount / gameData.totalBlanks) * 100);
        setScore(finalScore);
        setGameState('finished');
    };

    const resetGame = () => {
        setDroppedItems({});
        setAvailableOptions(gameData.options);
        setGameState('playing');
        setScore(0);
    };

    const returnItemToPool = (slotIndex) => {
        const item = droppedItems[slotIndex];
        if (item) {
            setAvailableOptions(prev => [...prev, item]);
            const newDropped = { ...droppedItems };
            delete newDropped[slotIndex];
            setDroppedItems(newDropped);
        }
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
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                        Puzzle Kata
                    </h1>
                </div>
                <button onClick={resetGame} className="p-2 bg-slate-800/50 rounded-full hover:bg-slate-700 transition" title="Reset">
                    <RefreshCw size={24} />
                </button>
            </div>

            {/* Game Area */}
            <div className="w-full max-w-3xl bg-slate-900/50 border border-slate-700 rounded-3xl p-8 mb-8 shadow-2xl">

                {gameState === 'finished' && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="mb-8 text-center bg-slate-800/80 p-6 rounded-2xl border border-slate-600"
                    >
                        <Trophy size={48} className={`mx-auto mb-2 ${score > 70 ? 'text-yellow-400' : 'text-slate-400'}`} />
                        <h2 className="text-3xl font-bold mb-2">{score}% Benar!</h2>
                        <p className="text-slate-400">
                            {score === 100 ? "Sempurna! Kamu hebat!" : "Terus berlatih!"}
                        </p>
                    </motion.div>
                )}

                <div className="text-xl md:text-2xl leading-loose font-medium flex flex-wrap gap-2 justify-center">
                    {gameData.allWords.map((word, idx) => {
                        const isBlank = gameData.blankIndices.has(idx);

                        if (!isBlank) {
                            return <span key={idx} className="text-slate-400">{word}</span>;
                        }

                        // It's a blank slot
                        const filledItem = droppedItems[idx];
                        const isCorrect = gameState === 'finished' && filledItem && filledItem.word === word.replace(/[^\w]/g, '');
                        const isWrong = gameState === 'finished' && filledItem && !isCorrect;

                        return (
                            <div
                                key={idx}
                                data-slot-index={idx}
                                onClick={() => gameState !== 'finished' && returnItemToPool(idx)}
                                className={`
                                    min-w-[80px] h-10 px-3 border-b-2 transition-all flex items-center justify-center cursor-pointer relative
                                    ${filledItem
                                        ? (gameState === 'finished'
                                            ? (isCorrect ? 'border-green-500 bg-green-500/20 text-green-300' : 'border-red-500 bg-red-500/20 text-red-300')
                                            : 'border-blue-400 bg-blue-500/20 text-blue-200'
                                        )
                                        : 'border-slate-600 bg-slate-800/50 border-dashed ' // removed animate-pulse to avoid rendering/reflow issues during active drag if heavy
                                    }
                                `}
                            >
                                {filledItem ? filledItem.word : "?"}
                                {/* Original punctuation if any */}
                                {/* Implementing punctuation carefully is tricky if we strip it. For now, simplified. */}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Options Pool */}
            {gameState !== 'finished' && (
                <div className="w-full max-w-4xl relative z-10">
                    <p className="text-center text-slate-500 mb-4 text-xs font-bold uppercase tracking-widest text-opacity-70">
                        Tahan & Geser Jawaban ke Slot Kosong
                    </p>
                    <div className="flex flex-wrap gap-2 justify-center min-h-[80px]">
                        {availableOptions.map((opt) => (
                            <motion.div
                                key={opt.id}
                                layoutId={opt.id}
                                drag
                                dragSnapToOrigin
                                dragMomentum={false}
                                onDragEnd={(e, info) => handleDragEnd(e, info, opt)}
                                whileHover={{ scale: 1.05, cursor: 'grab', zIndex: 50 }}
                                whileDrag={{ scale: 1.1, cursor: 'grabbing', zIndex: 100 }}
                                className="px-4 py-2 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-lg text-sm font-semibold shadow-md shadow-indigo-500/20 text-white select-none touch-none"
                            >
                                {opt.word}
                            </motion.div>
                        ))}
                    </div>
                </div>
            )}

            {/* Controls */}
            {gameState !== 'finished' && (
                <div className="mt-12">
                    <button
                        onClick={checkAnswers}
                        disabled={availableOptions.length > 0} // Can only submit if all used? Or allow partial? Allow partial.
                        className={`px-8 py-4 rounded-full font-bold text-lg shadow-xl transition-all
                            ${availableOptions.length === 0
                                ? 'bg-green-500 hover:bg-green-400 text-white shadow-green-500/30 scale-100'
                                : 'bg-slate-700 text-slate-500 cursor-not-allowed grayscale'
                            }
                        `}
                    >
                        Cek Jawaban
                    </button>
                </div>
            )}

        </div>
    );
}
