// Morse Code Mapping
const MORSE_CODE = {
    'A': '.-', 'B': '-...', 'C': '-.-.', 'D': '-..',
    'E': '.', 'F': '..-.', 'G': '--.', 'H': '....',
    'I': '..', 'J': '.---', 'K': '-.-', 'L': '.-..',
    'M': '--', 'N': '-.', 'O': '---', 'P': '.--.',
    'Q': '--.-', 'R': '.-.', 'S': '...', 'T': '-',
    'U': '..-', 'V': '...-', 'W': '.--', 'X': '-..-',
    'Y': '-.--', 'Z': '--..',
    '0': '-----', '1': '.----', '2': '..---', '3': '...--',
    '4': '....-', '5': '.....', '6': '-....', '7': '--...',
    '8': '---..', '9': '----.',
    '.': '.-.-.-', ',': '--..--', '?': '..--..', '!': '-.-.--',
    '/': '-..-.', '(': '-.--.', ')': '-.--.-', '&': '.-...',
    ':': '---...', ';': '-.-.-.', '=': '-...-', '+': '.-.-.',
    '-': '-....-', '_': '..--.-', '"': '.-..-.', '$': '...-..-',
    '@': '.--.-.', ' ': '/'
};

// Timing constants (in milliseconds)
export const TIMING = {
    DOT: 150,           // Duration of a dot
    DASH: 450,          // Duration of a dash (3x dot)
    SYMBOL_GAP: 150,    // Gap between dots/dashes in a letter
    LETTER_GAP: 450,    // Gap between letters (3x dot)
    WORD_GAP: 1050,     // Gap between words (7x dot)
};

/**
 * Encode text to Morse code
 * @param {string} text - Text to encode
 * @returns {string} Morse code string
 */
export function encodeToMorse(text) {
    return text
        .toUpperCase()
        .split('')
        .map(char => MORSE_CODE[char] || '')
        .filter(code => code !== '')
        .join(' ');
}

/**
 * Convert Morse code string to timing sequence
 * @param {string} morse - Morse code string
 * @returns {Array<{type: 'dot'|'dash'|'gap', duration: number}>}
 */
export function getMorseSequence(morse) {
    const sequence = [];

    for (let i = 0; i < morse.length; i++) {
        const char = morse[i];

        if (char === '.') {
            sequence.push({ type: 'dot', duration: TIMING.DOT });
            // Add gap after symbol (unless it's the last or next is space)
            if (i < morse.length - 1 && morse[i + 1] !== ' ' && morse[i + 1] !== '/') {
                sequence.push({ type: 'gap', duration: TIMING.SYMBOL_GAP });
            }
        } else if (char === '-') {
            sequence.push({ type: 'dash', duration: TIMING.DASH });
            // Add gap after symbol
            if (i < morse.length - 1 && morse[i + 1] !== ' ' && morse[i + 1] !== '/') {
                sequence.push({ type: 'gap', duration: TIMING.SYMBOL_GAP });
            }
        } else if (char === ' ') {
            sequence.push({ type: 'gap', duration: TIMING.LETTER_GAP });
        } else if (char === '/') {
            sequence.push({ type: 'gap', duration: TIMING.WORD_GAP });
        }
    }

    return sequence;
}

/**
 * Get Morse code display for a character
 * @param {string} char - Single character
 * @returns {string} Morse code or empty string
 */
export function getCharMorse(char) {
    return MORSE_CODE[char.toUpperCase()] || '';
}

export default {
    encodeToMorse,
    getMorseSequence,
    getCharMorse,
    TIMING,
    MORSE_CODE
};
