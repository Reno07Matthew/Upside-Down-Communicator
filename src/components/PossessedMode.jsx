import { useState, useEffect, useRef } from 'react';
import { playPossessedNoise, playStatic } from '../utils/audioPlayer';
import './PossessedMode.css';

const CREEPY_MESSAGES = [
    'HE IS WATCHING',
    'RUN',
    'THE GATE IS OPEN',
    'ELEVEN',
    'HELP ME',
    "IT'S TOO LATE",
    'DEMOGORGON',
    'THE UPSIDE DOWN',
    'THEY ARE COMING',
    'NO ESCAPE',
    'FIND WILL',
    '011',
];

const GLITCH_CHARS = '!@#$%^&*()█▓▒░<>?/\\|';

function PossessedMode({ timeRemaining }) {
    const [creepyMessage, setCreepyMessage] = useState('');
    const [messagePosition, setMessagePosition] = useState({ top: 50, left: 50 });
    const [glitchBlocks, setGlitchBlocks] = useState([]);
    const [scrambledText, setScrambledText] = useState('SYSTEM COMPROMISED');
    const intervalRef = useRef(null);

    // Play demonic sounds
    useEffect(() => {
        playPossessedNoise(2000);
        const soundInterval = setInterval(() => {
            playStatic(200);
        }, 500);
        return () => clearInterval(soundInterval);
    }, []);

    // Random creepy messages
    useEffect(() => {
        const showMessage = () => {
            const msg = CREEPY_MESSAGES[Math.floor(Math.random() * CREEPY_MESSAGES.length)];
            setCreepyMessage(msg);
            setMessagePosition({
                top: 10 + Math.random() * 70,
                left: 10 + Math.random() * 70,
            });

            setTimeout(() => setCreepyMessage(''), 200 + Math.random() * 300);
        };

        const interval = setInterval(showMessage, 800 + Math.random() * 1500);
        showMessage();

        return () => clearInterval(interval);
    }, []);

    // Glitch blocks
    useEffect(() => {
        const createBlock = () => {
            const id = Date.now();
            const block = {
                id,
                top: Math.random() * 100,
                left: Math.random() * 100,
                width: 20 + Math.random() * 100,
                height: 5 + Math.random() * 30,
                color: Math.random() > 0.5 ? '#ff0000' : '#ff00ff',
            };

            setGlitchBlocks(prev => [...prev, block]);

            setTimeout(() => {
                setGlitchBlocks(prev => prev.filter(b => b.id !== id));
            }, 50 + Math.random() * 150);
        };

        const interval = setInterval(createBlock, 100);
        return () => clearInterval(interval);
    }, []);

    // Scramble text
    useEffect(() => {
        intervalRef.current = setInterval(() => {
            const base = 'SYSTEM COMPROMISED';
            let scrambled = '';
            for (let i = 0; i < base.length; i++) {
                if (Math.random() > 0.7) {
                    scrambled += GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)];
                } else {
                    scrambled += base[i];
                }
            }
            setScrambledText(scrambled);
        }, 100);

        return () => clearInterval(intervalRef.current);
    }, []);

    return (
        <div className="possessed-mode screen-shake">
            {/* Scanline glitches */}
            <div className="scanline-glitch"></div>

            {/* Static noise overlay */}
            <div className="static-overlay"></div>

            {/* Glitch blocks */}
            {glitchBlocks.map(block => (
                <div
                    key={block.id}
                    className="glitch-block"
                    style={{
                        top: `${block.top}%`,
                        left: `${block.left}%`,
                        width: `${block.width}px`,
                        height: `${block.height}px`,
                        background: block.color,
                    }}
                />
            ))}

            {/* Main content */}
            <div className="possessed-content glitch">
                <div className="possessed-header glitch-text">
                    <span>⚠ DIMENSIONAL BREACH ⚠</span>
                </div>

                <div className="possessed-title">{scrambledText}</div>

                <div className="possessed-countdown">
                    <span className="countdown-label">POSSESSION:</span>
                    <span className="countdown-value warning-flash">{timeRemaining}s</span>
                </div>

                <div className="possessed-warning">
                    SANITY LEVEL: 0%
                    <br />
                    ATTEMPTING SYSTEM RECOVERY...
                </div>
            </div>

            {/* Creepy message flash */}
            {creepyMessage && (
                <div
                    className="creepy-message glitch-text"
                    style={{
                        top: `${messagePosition.top}%`,
                        left: `${messagePosition.left}%`,
                    }}
                >
                    {creepyMessage}
                </div>
            )}

            {/* VHS tracking lines */}
            <div className="vhs-tracking"></div>
        </div>
    );
}

export default PossessedMode;
