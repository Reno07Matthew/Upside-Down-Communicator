import { useState, useEffect, useRef, useCallback } from 'react';
import { playSuccess, playError, playBeep } from '../utils/audioPlayer';
import './RecoveryChallenge.css';

const KONAMI_CODE = [
    'ArrowUp', 'ArrowUp',
    'ArrowDown', 'ArrowDown',
    'ArrowLeft', 'ArrowRight',
    'ArrowLeft', 'ArrowRight',
    'b', 'a'
];

const KEY_DISPLAY = {
    'ArrowUp': '↑',
    'ArrowDown': '↓',
    'ArrowLeft': '←',
    'ArrowRight': '→',
    'b': 'B',
    'a': 'A',
};

function RecoveryChallenge({ onSuccess }) {
    const [progress, setProgress] = useState(0);
    const [isComplete, setIsComplete] = useState(false);
    const [showError, setShowError] = useState(false);
    const progressRef = useRef(0);

    const handleKeyDown = useCallback((e) => {
        if (isComplete) return;

        const key = e.key.toLowerCase() === 'b' ? 'b' :
            e.key.toLowerCase() === 'a' ? 'a' : e.key;
        const expectedKey = KONAMI_CODE[progressRef.current];

        if (key === expectedKey ||
            (expectedKey === 'b' && e.key.toLowerCase() === 'b') ||
            (expectedKey === 'a' && e.key.toLowerCase() === 'a')) {
            // Correct key
            playBeep(400 + (progressRef.current * 50), 50, 'sine');
            progressRef.current += 1;
            setProgress(progressRef.current);

            if (progressRef.current >= KONAMI_CODE.length) {
                // Complete!
                setIsComplete(true);
                playSuccess();
                setTimeout(() => {
                    onSuccess();
                }, 1500);
            }
        } else {
            // Wrong key - reset
            playError();
            progressRef.current = 0;
            setProgress(0);
            setShowError(true);
            setTimeout(() => setShowError(false), 500);
        }
    }, [isComplete, onSuccess]);

    useEffect(() => {
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleKeyDown]);

    // Get progress bar
    const getProgressBar = () => {
        const filled = Math.floor((progress / KONAMI_CODE.length) * 20);
        const empty = 20 - filled;
        return '█'.repeat(filled) + '░'.repeat(empty);
    };

    return (
        <div className={`recovery-challenge crt-screen ${isComplete ? 'success' : ''} ${showError ? 'error' : ''}`}>
            <div className="recovery-container">
                {/* ASCII Art Header */}
                <pre className="recovery-header glow-text">
                    {`
██████╗ ███████╗ ██████╗ ██████╗ ██╗   ██╗███████╗██████╗ 
██╔══██╗██╔════╝██╔════╝██╔═══██╗██║   ██║██╔════╝██╔══██╗
██████╔╝█████╗  ██║     ██║   ██║██║   ██║█████╗  ██████╔╝
██╔══██╗██╔══╝  ██║     ██║   ██║╚██╗ ██╔╝██╔══╝  ██╔══██╗
██║  ██║███████╗╚██████╗╚██████╔╝ ╚████╔╝ ███████╗██║  ██║
╚═╝  ╚═╝╚══════╝ ╚═════╝ ╚═════╝   ╚═══╝  ╚══════╝╚═╝  ╚═╝
`}
                </pre>

                <div className="recovery-message warning-flash">
                    ⚠ DIMENSIONAL BREACH DETECTED ⚠
                </div>

                <div className="recovery-instruction">
                    ENTER THE ANCIENT CODE TO RESTORE SYSTEM STABILITY
                </div>

                {/* Code Display */}
                <div className="code-display">
                    {KONAMI_CODE.map((key, index) => (
                        <span
                            key={index}
                            className={`code-key ${index < progress ? 'completed' : ''} ${index === progress ? 'current' : ''}`}
                        >
                            {KEY_DISPLAY[key]}
                        </span>
                    ))}
                </div>

                {/* Progress Bar */}
                <div className="recovery-progress">
                    <span className="progress-label">PROGRESS:</span>
                    <span className="progress-bar glow-text">[{getProgressBar()}]</span>
                    <span className="progress-percent">{Math.floor((progress / KONAMI_CODE.length) * 100)}%</span>
                </div>

                {/* Input Display */}
                <div className="input-display">
                    <span className="input-label">INPUT:</span>
                    <div className="input-keys">
                        {KONAMI_CODE.map((key, index) => (
                            <span
                                key={index}
                                className={`input-key ${index < progress ? 'filled' : ''}`}
                            >
                                {index < progress ? KEY_DISPLAY[KONAMI_CODE[index]] : '[ ]'}
                            </span>
                        ))}
                    </div>
                </div>

                {/* Status Messages */}
                {isComplete && (
                    <div className="recovery-success glow-text-strong">
                        ★★★ SYSTEM RESTORED ★★★
                    </div>
                )}

                {showError && (
                    <div className="recovery-error warning-flash">
                        ✖ INVALID INPUT - SEQUENCE RESET ✖
                    </div>
                )}

                {/* Footer */}
                <div className="recovery-footer">
                    <span className="text-dim">───────────────────────────────────</span>
                    <br />
                    <span>EMERGENCY PROTOCOL v1.983</span>
                </div>
            </div>
        </div>
    );
}

export default RecoveryChallenge;
