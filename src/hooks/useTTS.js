import { useState, useEffect, useRef } from 'react';

/**
 * @typedef {Object} UseTTSOptions
 * @property {number} rate - Speech rate (0.5 to 2.0)
 * @property {string} lang - Language code (default 'id-ID')
 * @property {Function} onEnd - Callback when a single utterance ends
 */

/**
 * Hook to manage Text-to-Speech
 * @param {UseTTSOptions} options 
 */
export function useTTS({ rate = 1.0, lang = 'id-ID', onEnd } = {}) {
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [voices, setVoices] = useState([]);
    const synth = useRef(window.speechSynthesis);

    useEffect(() => {
        const loadVoices = () => {
            const vs = synth.current.getVoices();
            setVoices(vs);
        };

        loadVoices();
        if (speechSynthesis.onvoiceschanged !== undefined) {
            speechSynthesis.onvoiceschanged = loadVoices;
        }
    }, []);

    const speak = (text) => {
        if (synth.current.speaking) {
            synth.current.cancel();
        }

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = lang;
        utterance.rate = rate;

        // Prefer an Indonesian voice if available
        const idVoice = voices.find(v => v.lang.includes('id') || v.lang.includes('ind'));
        if (idVoice) {
            utterance.voice = idVoice;
        }

        utterance.onstart = () => setIsSpeaking(true);

        utterance.onend = () => {
            setIsSpeaking(false);
            if (onEnd) onEnd();
        };

        utterance.onerror = (e) => {
            // "interrupted" or "canceled" are expected when we stop/switch items
            if (e.error === 'interrupted' || e.error === 'canceled') {
                setIsSpeaking(false);
                return;
            }
            console.error("TTS Error:", e);
            setIsSpeaking(false);
        };

        synth.current.speak(utterance);
    };

    const cancel = () => {
        synth.current.cancel();
        setIsSpeaking(false);
    };

    const pause = () => {
        synth.current.pause();
        setIsSpeaking(false); // UI state update, though technically 'paused'
    };

    const resume = () => {
        synth.current.resume();
        setIsSpeaking(true);
    };

    return { speak, cancel, pause, resume, isSpeaking, voices };
}
