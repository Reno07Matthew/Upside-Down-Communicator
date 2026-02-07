import './MorseReference.css';

const MORSE_CODE = {
    'A': '·−', 'B': '−···', 'C': '−·−·', 'D': '−··',
    'E': '·', 'F': '··−·', 'G': '−−·', 'H': '····',
    'I': '··', 'J': '·−−−', 'K': '−·−', 'L': '·−··',
    'M': '−−', 'N': '−·', 'O': '−−−', 'P': '·−−·',
    'Q': '−−·−', 'R': '·−·', 'S': '···', 'T': '−',
    'U': '··−', 'V': '···−', 'W': '·−−', 'X': '−··−',
    'Y': '−·−−', 'Z': '−−··',
};

function MorseReference() {
    const letters = Object.entries(MORSE_CODE);

    return (
        <div className="morse-reference">
            <div className="panel-header">[ MORSE CODE REFERENCE ]</div>
            <div className="morse-grid">
                {letters.map(([letter, code]) => (
                    <div key={letter} className="morse-item">
                        <span className="morse-letter">{letter}</span>
                        <span className="morse-code glow-text">{code}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default MorseReference;
