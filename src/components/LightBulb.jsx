import './LightBulb.css';

function LightBulb({ isLit }) {
    return (
        <div className={`light-bulb ${isLit ? 'lit' : ''}`}>
            <div className="bulb-body">
                <div className="bulb-filament"></div>
            </div>
            <div className="bulb-base"></div>
            <div className="bulb-label">{isLit ? 'ON' : 'OFF'}</div>
        </div>
    );
}

export default LightBulb;
