import { useState, useEffect, useCallback } from 'react';
import { playBeep } from '../utils/audioPlayer';
import './BootSequence.css';

const ASCII_LOGO = `
██╗  ██╗ █████╗ ██╗    ██╗██╗  ██╗██╗███╗   ██╗███████╗
██║  ██║██╔══██╗██║    ██║██║ ██╔╝██║████╗  ██║██╔════╝
███████║███████║██║ █╗ ██║█████╔╝ ██║██╔██╗ ██║███████╗
██╔══██║██╔══██║██║███╗██║██╔═██╗ ██║██║╚██╗██║╚════██║
██║  ██║██║  ██║╚███╔███╔╝██║  ██╗██║██║ ╚████║███████║
╚═╝  ╚═╝╚═╝  ╚═╝ ╚══╝╚══╝ ╚═╝  ╚═╝╚═╝╚═╝  ╚═══╝╚══════╝
     NATIONAL LABORATORY - DEPARTMENT OF ENERGY`;

const BOOT_LINES = [
    'HAWKINS NATIONAL LABORATORY',
    'INTERDIMENSIONAL COMMUNICATION SYSTEM',
    'MODEL: HNL-UDC-1983',
    '',
    '───────────────────────────────────────',
    '',
    'INITIALIZING SYSTEMS...',
    '',
    '    LOADING KERNEL..................... OK',
    '    MEMORY TEST: 640K.................. OK',
    '    CHECKING DIMENSIONAL ARRAYS........ OK',
    '    CALIBRATING FREQUENCY MODULATORS... OK',
    '    ESTABLISHING DIMENSIONAL LINK......',
    '    ⚠ WARNING: UNSTABLE CONNECTION DETECTED',
    '    LOADING COMMUNICATION PROTOCOLS.... OK',
    '    INITIALIZING MORSE ENCODER......... OK',
    '    SANITY MONITORING SYSTEM........... ACTIVE',
    '',
    '═══════════════════════════════════════',
    '',
    '>>> SYSTEM READY <<<',
];

function BootSequence({ onComplete }) {
    const [visibleLines, setVisibleLines] = useState([]);
    const [showPrompt, setShowPrompt] = useState(false);
    const [cursorVisible, setCursorVisible] = useState(true);

    useEffect(() => {
        let lineIndex = 0;
        let timeoutId;

        const addLine = () => {
            if (lineIndex < BOOT_LINES.length) {
                setVisibleLines(prev => [...prev, BOOT_LINES[lineIndex]]);

                // Play ascending beep tone
                const freq = 200 + (lineIndex * 30);
                playBeep(freq, 30, 'square');

                lineIndex++;
                const delay = 80 + Math.random() * 120;
                timeoutId = setTimeout(addLine, delay);
            } else {
                // Boot complete - play success chord
                playBeep(523, 80, 'sine');
                setTimeout(() => playBeep(659, 80, 'sine'), 100);
                setTimeout(() => playBeep(784, 120, 'sine'), 200);
                setTimeout(() => setShowPrompt(true), 500);
            }
        };

        timeoutId = setTimeout(addLine, 500);
        return () => clearTimeout(timeoutId);
    }, []);

    // Cursor blink
    useEffect(() => {
        const interval = setInterval(() => {
            setCursorVisible(prev => !prev);
        }, 500);
        return () => clearInterval(interval);
    }, []);

    // Handle key press / click to continue
    const handleContinue = useCallback(() => {
        if (showPrompt) {
            playBeep(800, 50, 'sine');
            onComplete();
        }
    }, [showPrompt, onComplete]);

    useEffect(() => {
        const handleKeyDown = () => handleContinue();
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleContinue]);

    return (
        <div className="boot-sequence crt-screen" onClick={handleContinue}>
            <div className="boot-container">
                <pre className="boot-logo glow-text">{ASCII_LOGO}</pre>

                <div className="boot-lines">
                    {visibleLines.map((line, index) => (
                        <div
                            key={index}
                            className={`boot-line glow-text ${line && line.includes('WARNING') ? 'text-warning warning-flash' : ''
                                } ${line && line.includes('>>> SYSTEM READY <<<') ? 'glow-text-strong' : ''
                                }`}
                        >
                            {line || ''}
                        </div>
                    ))}
                </div>

                {showPrompt && (
                    <div className="boot-prompt glow-text">
                        <span>PRESS ANY KEY TO CONTINUE...</span>
                        <span className={`cursor ${cursorVisible ? '' : 'hidden'}`}>█</span>
                    </div>
                )}
            </div>
        </div>
    );
}

export default BootSequence;
