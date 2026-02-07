import { useState, useCallback, useRef } from 'react';
import { getMorseSequence, encodeToMorse } from '../utils/morseCode';
import { playDot, playDash } from '../utils/audioPlayer';

/**
 * Custom hook for playing Morse code with synchronized audio and visual
 */
export function useMorsePlayer() {
    const [isPlaying, setIsPlaying] = useState(false);
    const [isLit, setIsLit] = useState(false);
    const [currentMorse, setCurrentMorse] = useState('');
    const [currentChar, setCurrentChar] = useState('');
    const [progress, setProgress] = useState(0);

    const timeoutRef = useRef(null);
    const sequenceRef = useRef([]);
    const indexRef = useRef(0);
    const totalRef = useRef(0);
    const messageRef = useRef('');
    const charIndexRef = useRef(0);

    const stop = useCallback(() => {
        setIsPlaying(false);
        setIsLit(false);
        setProgress(0);
        setCurrentChar('');
        setCurrentMorse('');

        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
        }

        sequenceRef.current = [];
        indexRef.current = 0;
        totalRef.current = 0;
    }, []);

    const playNext = useCallback(() => {
        const sequence = sequenceRef.current;
        const index = indexRef.current;

        if (index >= sequence.length) {
            // Finished playing
            setIsPlaying(false);
            setIsLit(false);
            setProgress(100);
            setCurrentChar('');
            return;
        }

        // Calculate progress
        const progressPercent = Math.floor((index / totalRef.current) * 100);
        setProgress(progressPercent);

        const item = sequence[index];
        indexRef.current = index + 1;

        if (item.type === 'dot' || item.type === 'dash') {
            // Turn on light and play sound
            setIsLit(true);

            if (item.type === 'dot') {
                playDot();
            } else {
                playDash();
            }

            // Turn off light after duration
            timeoutRef.current = setTimeout(() => {
                setIsLit(false);
                // Small gap before next item
                timeoutRef.current = setTimeout(playNext, 80);
            }, item.duration);
        } else if (item.type === 'gap') {
            // Just wait for the gap duration
            setIsLit(false);

            // Update current character display on letter gap
            if (item.duration >= 450) {
                charIndexRef.current += 1;
                const msg = messageRef.current;
                if (charIndexRef.current < msg.length) {
                    const nextChar = msg[charIndexRef.current];
                    setCurrentChar(nextChar);
                    // Get morse for this character
                    const charMorse = encodeToMorse(nextChar);
                    setCurrentMorse(charMorse);
                }
            }

            timeoutRef.current = setTimeout(playNext, item.duration);
        }
    }, []);

    const play = useCallback((text) => {
        // Stop any current playback
        stop();

        const upperText = text.toUpperCase();
        messageRef.current = upperText;
        charIndexRef.current = 0;

        // Encode text to Morse
        const morse = encodeToMorse(upperText);
        setCurrentMorse(morse.split(' ')[0] || '');

        if (!morse) return;

        // Set first character
        if (upperText.length > 0) {
            setCurrentChar(upperText[0]);
        }

        // Get timing sequence
        const sequence = getMorseSequence(morse);
        sequenceRef.current = sequence;
        indexRef.current = 0;
        totalRef.current = sequence.length;

        setProgress(0);
        setIsPlaying(true);

        // Start playing after a small delay
        timeoutRef.current = setTimeout(playNext, 200);
    }, [stop, playNext]);

    return {
        isPlaying,
        isLit,
        currentMorse,
        currentChar,
        progress,
        play,
        stop,
    };
}

export default useMorsePlayer;
