import Image from 'next/image';

interface SonoffControlProps {
  sonoffStatus: string;
  powerStatus: string;
  temperature: number | null;
  onToggle: () => void;
}

export default function SonoffControl({
  sonoffStatus,
  powerStatus,
  temperature,
  onToggle,
}: SonoffControlProps) {
  return (
    <div className="status-box full-width">
      <h3>Sonoff</h3>
      <div className="sonoff-panel new-layout">
        <div className="text-status">
          <div>
            Status: <span className={`status1 ${sonoffStatus}`}>{sonoffStatus}</span>
          </div>
          <div>
            Power: <span className={`power-status ${powerStatus}`}>{powerStatus}</span>
          </div>
        </div>
        <div className="image-container">
          <Image
            src="/water-pump.avif"
            alt="Water Pump"
            className="shadow-img1"
            width={50}
            height={50}
          />
        </div>
      </div>
      <div className="button-container">
        <button id="toggleBtn" onClick={onToggle} style={{ width: '250px', height: '100px' }}>
          Toggle
        </button>
      </div>
      <div className="temp-panel">
        <h3>Temperature Office Room</h3>
        <div className="temp-value">
          <span id="tempValue" className="temp-status">
            {temperature !== null && temperature !== undefined
              ? `${temperature.toFixed(1)} °C`
              : 'N/A'}
          </span>
        </div>
      </div>
    </div>
  );
}
