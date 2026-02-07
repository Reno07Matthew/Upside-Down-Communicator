import './SanityMeter.css';

function SanityMeter({ sanity, status }) {
    // Calculate bar display
    const filled = Math.floor(sanity / 10);
    const empty = 10 - filled;
    const bar = '█'.repeat(filled) + '░'.repeat(empty);

    // Determine color class based on sanity level
    let colorClass = 'stable';
    if (sanity <= 20) {
        colorClass = 'critical';
    } else if (sanity <= 50) {
        colorClass = 'unstable';
    }

    return (
        <div className={`sanity-meter ${colorClass}`}>
            <div className="sanity-header">
                <span className="sanity-label">SANITY LEVEL</span>
                <span className={`sanity-status ${colorClass === 'critical' ? 'warning-flash' : ''}`}>
                    {status}
                </span>
            </div>
            <div className="sanity-bar-container">
                <span className="sanity-bar glow-text">{bar}</span>
                <span className="sanity-percent">{sanity}%</span>
            </div>
        </div>
    );
}

export default SanityMeter;
