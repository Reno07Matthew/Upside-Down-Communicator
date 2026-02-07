import { useState, useEffect, useRef, useCallback } from 'react';

const KONAMI_CODE = [
    'ArrowUp', 'ArrowUp',
    'ArrowDown', 'ArrowDown',
    'ArrowLeft', 'ArrowRight',
    'ArrowLeft', 'ArrowRight',
    'b', 'a'
];

/**
 * Custom hook for detecting Konami code input
 */
export function useKonamiCode(onSuccess) {
    const [progress, setProgress] = useState(0);
    const [isComplete, setIsComplete] = useState(false);
    const progressRef = useRef(0);

    const reset = useCallback(() => {
        progressRef.current = 0;
        setProgress(0);
        setIsComplete(false);
    }, []);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (isComplete) return;

            const key = e.key.toLowerCase() === 'b' ? 'b' :
                e.key.toLowerCase() === 'a' ? 'a' : e.key;
            const expectedKey = KONAMI_CODE[progressRef.current];

            if (key === expectedKey ||
                (expectedKey === 'b' && e.key.toLowerCase() === 'b') ||
                (expectedKey === 'a' && e.key.toLowerCase() === 'a')) {
                // Correct key
                progressRef.current += 1;
                setProgress(progressRef.current);

                if (progressRef.current >= KONAMI_CODE.length) {
                    // Complete!
                    setIsComplete(true);
                    if (onSuccess) {
                        onSuccess();
                    }
                }
            } else {
                // Wrong key - reset
                progressRef.current = 0;
                setProgress(0);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isComplete, onSuccess]);

    // Build sequence display
    const sequence = KONAMI_CODE.map((key, index) => ({
        key: key === 'ArrowUp' ? '↑' :
            key === 'ArrowDown' ? '↓' :
                key === 'ArrowLeft' ? '←' :
                    key === 'ArrowRight' ? '→' :
                        key.toUpperCase(),
        completed: index < progress
    }));

    return {
        sequence,
        progress,
        isComplete,
        reset
    };
}

export default useKonamiCode;
