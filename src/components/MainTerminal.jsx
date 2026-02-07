import { useState, useEffect, useCallback } from 'react';
import { useGame } from '../context/GameContext';
import { useMorsePlayer } from '../hooks/useMorsePlayer';
import { encodeToMorse } from '../utils/morseCode';
import SanityMeter from './SanityMeter';
import MorseReference from './MorseReference';
import LightBulb from './LightBulb';
import './MainTerminal.css';

const ASCII_HEADER = `
╔═══════════════════════════════════════════════════════════════════════════╗
║  ██╗   ██╗██████╗ ███████╗██╗██████╗ ███████╗    ██████╗  ██████╗ ██╗    ██╗███╗   ██╗  ║
║  ██║   ██║██╔══██╗██╔════╝██║██╔══██╗██╔════╝    ██╔══██╗██╔═══██╗██║    ██║████╗  ██║  ║
║  ██║   ██║██████╔╝███████╗██║██║  ██║█████╗      ██║  ██║██║   ██║██║ █╗ ██║██╔██╗ ██║  ║
║  ██║   ██║██╔═══╝ ╚════██║██║██║  ██║██╔══╝      ██║  ██║██║   ██║██║███╗██║██║╚██╗██║  ║
║  ╚██████╔╝██║     ███████║██║██████╔╝███████╗    ██████╔╝╚██████╔╝╚███╔███╔╝██║ ╚████║  ║
║   ╚═════╝ ╚═╝     ╚══════╝╚═╝╚═════╝ ╚══════╝    ╚═════╝  ╚═════╝  ╚══╝╚══╝ ╚═╝  ╚═══╝  ║
║                        C O M M U N I C A T O R                                          ║
║           HAWKINS NATIONAL LABORATORY - TOP SECRET - v1.0                               ║
╚═══════════════════════════════════════════════════════════════════════════════════════════╝`;

function MainTerminal() {
    const { state, actions } = useGame();
    const { isPlaying, isLit, currentMorse, currentChar, progress, play, stop } = useMorsePlayer();
    const [currentTime, setCurrentTime] = useState(new Date());
    const [inputValue, setInputValue] = useState('');
    const [showHelp, setShowHelp] = useState(false);
    const [showSettings, setShowSettings] = useState(false);

    // Handle Keyboard Shortcuts (F1, F2, F3)
    useEffect(() => {
        const handleShortcuts = (e) => {
            if (e.key === 'F1') {
                e.preventDefault();
                setShowHelp(prev => !prev);
                setShowSettings(false);
            } else if (e.key === 'F2') {
                e.preventDefault();
                setShowSettings(prev => !prev);
                setShowHelp(false);
            } else if (e.key === 'F3') {
                e.preventDefault();
                setInputValue('');
                if (window.confirm('WIPE TERMINAL HISTORY?')) {
                    actions.dispatch({ type: 'ADD_TO_HISTORY', payload: { text: '--- SESSION WIPED ---', morse: '', time: formatTime(new Date()) } });
                }
            } else if (e.key === 'Escape') {
                setShowHelp(false);
                setShowSettings(false);
            }
        };

        window.addEventListener('keydown', handleShortcuts);
        return () => window.removeEventListener('keydown', handleShortcuts);
    }, [actions]);

    // Update clock every second
    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    // Format date in 1983 style
    const formatDate = (date) => {
        const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
        const day = date.getDate().toString().padStart(2, '0');
        const month = months[date.getMonth()];
        return `${month}-${day}-1983`;
    };

    const formatTime = (date) => {
        return date.toLocaleTimeString('en-US', { hour12: false });
    };

    // Handle transmit
    const handleTransmit = useCallback(() => {
        if (!inputValue.trim() || isPlaying) return;

        const message = inputValue.toUpperCase();
        const morse = encodeToMorse(message);

        // Add to history
        actions.addToHistory(message, morse);

        // Start playing morse
        play(message);

        // Clear input
        setInputValue('');
    }, [inputValue, isPlaying, play, actions]);

    // Handle key down
    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !isPlaying) {
            handleTransmit();
        }
    };

    // Get sanity bar
    const getSanityBar = () => {
        const filled = Math.floor(state.sanity / 10);
        const empty = 10 - filled;
        return '█'.repeat(filled) + '░'.repeat(empty);
    };

    // Get progress bar
    const getProgressBar = () => {
        const filled = Math.floor(progress / 5);
        const empty = 20 - filled;
        return '█'.repeat(filled) + '░'.repeat(empty);
    };

    return (
        <div className="main-terminal crt-screen">
            <div className="terminal-container">
                {/* ASCII Header */}
                <pre className="terminal-header glow-text">{ASCII_HEADER}</pre>

                {/* Status Bar */}
                <div className="status-bar">
                    <span>STATION: HAWKINS-01</span>
                    <span>{formatDate(currentTime)}</span>
                    <span className="glow-text">{formatTime(currentTime)}</span>
                    <span>STATUS: {isPlaying ? 'TRANSMITTING' : 'STANDBY'}</span>
                </div>

                {/* Main Content */}
                <div className="terminal-main">
                    {/* Left Panel */}
                    <div className="left-panel">
                        {/* System Status */}
                        <div className="panel system-status">
                            <div className="panel-header">[ SYSTEM STATUS ]</div>
                            <div className="panel-content">
                                <SanityMeter sanity={state.sanity} status={state.sanityStatus} />
                                <div className="status-row">
                                    <span className="label">DATE:</span>
                                    <span className="value">{formatDate(currentTime)}</span>
                                </div>
                                <div className="status-row">
                                    <span className="label">TIME:</span>
                                    <span className="value glow-text">{formatTime(currentTime)}</span>
                                </div>
                            </div>
                        </div>

                        {/* Message Input */}
                        <div className="panel input-panel">
                            <div className="panel-header">[ ENTER TRANSMISSION ]</div>
                            <div className="panel-content">
                                <div className="input-wrapper">
                                    <span className="input-prefix">MSG://</span>
                                    <input
                                        type="text"
                                        className="terminal-input"
                                        value={inputValue}
                                        onChange={(e) => setInputValue(e.target.value.toUpperCase())}
                                        onKeyDown={handleKeyDown}
                                        placeholder="ENTER MESSAGE..."
                                        maxLength={50}
                                        disabled={isPlaying}
                                    />
                                    <span className="cursor-blink">█</span>
                                </div>
                                <div className="char-count">{inputValue.length}/50 CHARS</div>
                            </div>
                        </div>

                        {/* Message History */}
                        <div className="panel history-panel">
                            <div className="panel-header">[ MESSAGE HISTORY ]</div>
                            <div className="panel-content history-list">
                                {state.messageHistory.length === 0 ? (
                                    <div className="text-dim">NO TRANSMISSIONS</div>
                                ) : (
                                    state.messageHistory.slice(0, 5).map((entry, index) => (
                                        <div key={index} className="history-entry">
                                            <span className="history-text">&gt; {entry.text}</span>
                                            <span className="history-time text-dim">{entry.time}</span>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right Panel */}
                    <div className="right-panel">
                        {/* Transmission Module */}
                        <div className="panel transmission-panel">
                            <div className="panel-header">[ TRANSMISSION MODULE ]</div>
                            <div className="panel-content transmission-content">
                                {/* Light Bulb */}
                                <LightBulb isLit={isLit} />

                                {/* Current Character */}
                                <div className="current-display">
                                    <div className="current-row">
                                        <span className="label">CURRENT:</span>
                                        <span className="value glow-text-strong">{currentChar || '-'}</span>
                                    </div>
                                    <div className="current-row">
                                        <span className="label">PATTERN:</span>
                                        <span className="value glow-text">{currentMorse || '----'}</span>
                                    </div>
                                </div>

                                {/* Progress Bar */}
                                <div className="progress-section">
                                    <span className="label">PROGRESS:</span>
                                    <span className="progress-bar glow-text">[{getProgressBar()}]</span>
                                    <span className="progress-percent">{progress}%</span>
                                </div>

                                {/* Control Buttons */}
                                <div className="control-buttons">
                                    <button
                                        className="terminal-btn transmit-btn"
                                        onClick={handleTransmit}
                                        disabled={!inputValue.trim() || isPlaying}
                                    >
                                        [ TRANSMIT ]
                                    </button>
                                    <button
                                        className="terminal-btn abort-btn"
                                        onClick={stop}
                                        disabled={!isPlaying}
                                    >
                                        [ ABORT ]
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Morse Reference */}
                        <div className="panel reference-panel">
                            <MorseReference />
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="terminal-footer">
                    <button className="footer-btn" onClick={() => setShowHelp(true)}>
                        <span className="footer-hint">[F1] HELP</span>
                    </button>
                    <button className="footer-btn" onClick={() => setShowSettings(true)}>
                        <span className="footer-hint">[F2] SETTINGS</span>
                    </button>
                    <button className="footer-btn" onClick={() => setInputValue('')}>
                        <span className="footer-hint">[F3] CLEAR</span>
                    </button>
                    <span className="footer-brand">HAWKINS LAB © 1983</span>
                </div>

                {/* Help Overlay */}
                {showHelp && (
                    <div className="terminal-overlay" onClick={() => setShowHelp(false)}>
                        <div className="overlay-content panel" onClick={e => e.stopPropagation()}>
                            <div className="panel-header">[ OPERATION MANUAL ]</div>
                            <div className="panel-content">
                                <ul className="help-list">
                                    <li><span className="key">MSG://</span> TYPE YOUR MESSAGE IN THE INPUT BOX</li>
                                    <li><span className="key">TRANSMIT</span> CONVERTS TEXT TO VISUAL/AUDIO SIGNALS</li>
                                    <li><span className="key">LIGHT ON</span> INDICATES ACTIVE CARRIER FREQUENCY</li>
                                    <li><span className="key">SANITY</span> MONITOR SYSTEM STABILITY AT ALL TIMES</li>
                                    <li><span className="key">POSSESSION</span> SYSTEM BEHAVIOR MAY INVERT UNDER ATTACK</li>
                                    <li><span className="key">RECOVERY</span> ENTER AUTHORIZED CODE TO PURGE BREACH</li>
                                </ul>
                                <button className="terminal-btn close-btn" onClick={() => setShowHelp(false)}>[ CLOSE ]</button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Settings Overlay */}
                {showSettings && (
                    <div className="terminal-overlay" onClick={() => setShowSettings(false)}>
                        <div className="overlay-content panel" onClick={e => e.stopPropagation()}>
                            <div className="panel-header">[ SYSTEM SETTINGS ]</div>
                            <div className="panel-content">
                                <div className="settings-row">
                                    <span className="label">AUDIO SYSTEM:</span>
                                    <button
                                        className={`terminal-btn ${state.settings.soundEnabled ? 'text-success' : 'text-error'}`}
                                        onClick={() => actions.toggleSound()}
                                    >
                                        [ {state.settings.soundEnabled ? 'ENABLED' : 'DISABLED'} ]
                                    </button>
                                </div>
                                <div className="settings-row">
                                    <span className="label">CRT FILTER:</span>
                                    <span className="text-success">[ ACTIVE ]</span>
                                </div>
                                <div className="settings-desc text-dim">
                                    ADJUSTING AUDIO PARAMETERS MAY IMPROVE SIGNAL CLARITY IN HIGH-INTERFERENCE ZONES.
                                </div>
                                <button className="terminal-btn close-btn" onClick={() => setShowSettings(false)}>[ CLOSE ]</button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default MainTerminal;
