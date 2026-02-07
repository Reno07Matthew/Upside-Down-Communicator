// Web Audio API for Morse code beeps and sound effects

let audioContext = null;

/**
 * Get or create the AudioContext
 */
function getAudioContext() {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    // Resume if suspended (browsers require user interaction)
    if (audioContext.state === 'suspended') {
        audioContext.resume();
    }
    return audioContext;
}

let soundEnabled = true;

export function setSoundEnabled(enabled) {
    soundEnabled = enabled;
}

/**
 * Play a beep tone
 * @param {number} frequency - Frequency in Hz
 * @param {number} duration - Duration in milliseconds
 * @param {string} type - Oscillator type ('sine', 'square', 'triangle', 'sawtooth')
 */
export function playBeep(frequency = 600, duration = 150, type = 'sine') {
    if (!soundEnabled) return;
    const ctx = getAudioContext();
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);

    // Slight attack and release to avoid clicks
    gainNode.gain.setValueAtTime(0, ctx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.3, ctx.currentTime + 0.01);
    gainNode.gain.linearRampToValueAtTime(0.3, ctx.currentTime + (duration / 1000) - 0.01);
    gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + (duration / 1000));

    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + (duration / 1000));
}

/**
 * Play a Morse dot sound
 */
export function playDot() {
    playBeep(700, 150, 'sine');
}

/**
 * Play a Morse dash sound
 */
export function playDash() {
    playBeep(700, 450, 'sine');
}

/**
 * Play a distorted noise for possessed mode
 * @param {number} duration - Duration in milliseconds
 */
export function playPossessedNoise(duration = 500) {
    const ctx = getAudioContext();

    // Create noise buffer
    const bufferSize = ctx.sampleRate * (duration / 1000);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    // Create filter for distortion
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 500;
    filter.Q.value = 1;

    const gainNode = ctx.createGain();
    gainNode.gain.value = 0.15;

    noise.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(ctx.destination);

    noise.start();
    noise.stop(ctx.currentTime + (duration / 1000));
}

/**
 * Play static noise
 */
export function playStatic(duration = 100) {
    const ctx = getAudioContext();

    const bufferSize = ctx.sampleRate * (duration / 1000);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const gainNode = ctx.createGain();
    gainNode.gain.value = 0.05;

    noise.connect(gainNode);
    gainNode.connect(ctx.destination);

    noise.start();
    noise.stop(ctx.currentTime + (duration / 1000));
}

/**
 * Play a spooky low frequency hum
 */
export function playDemonicHum(duration = 2000) {
    const ctx = getAudioContext();
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.type = 'sawtooth';
    oscillator.frequency.setValueAtTime(50, ctx.currentTime);
    oscillator.frequency.linearRampToValueAtTime(30, ctx.currentTime + (duration / 1000));

    gainNode.gain.setValueAtTime(0, ctx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.1, ctx.currentTime + 0.5);
    gainNode.gain.linearRampToValueAtTime(0.1, ctx.currentTime + (duration / 1000) - 0.5);
    gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + (duration / 1000));

    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + (duration / 1000));
}

/**
 * Play success chime
 */
export function playSuccess() {
    playBeep(523, 150, 'sine'); // C
    setTimeout(() => playBeep(659, 150, 'sine'), 150); // E
    setTimeout(() => playBeep(784, 300, 'sine'), 300); // G
}

/**
 * Play error sound
 */
export function playError() {
    playBeep(200, 200, 'square');
    setTimeout(() => playBeep(150, 300, 'square'), 200);
}

export default {
    playBeep,
    playDot,
    playDash,
    playPossessedNoise,
    playStatic,
    playDemonicHum,
    playSuccess,
    playError
};
