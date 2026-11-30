import { useState } from 'react';

export default function FingerprintScanner({ onBack, onScan }) {
  const [scanning, setScanning] = useState(false);

  const handleScan = (quality, match) => {
    setScanning(true);
    setTimeout(() => { setScanning(false); onScan({ quality, match }); }, 900);
  };

  return (
    <div className="step-card">
      <div className="card-title">
        <span>2. Fingerprint Scanner</span>
        <button className="btn-inline-back" onClick={onBack}>Change</button>
      </div>

      <div className="fp-simulator-row">
        <div className={`fp-scanner-pad${scanning ? ' fp-scanning' : ''}`}>
          <svg viewBox="0 0 100 100" className="fp-svg">
            <path d="M50 15 C30 15 20 30 20 50 C20 70 32 85 50 85 C68 85 80 70 80 50 C80 30 70 15 50 15 Z" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
            <path d="M50 25 C37 25 30 36 30 50 C30 64 38 75 50 75 C62 75 70 64 70 50 C70 36 63 25 50 25" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
            <path d="M50 35 C42 35 38 42 38 50 C38 58 43 65 50 65 C57 65 62 58 62 50 C62 42 58 35 50 35" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
            <line x1="50" y1="45" x2="50" y2="55" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
          </svg>
          <div className="fp-laser" />
        </div>

        <div className="fp-options">
          <div className="radio-label-title">Simulate Fingerprint Quality &amp; Match:</div>
          <div className="quick-action-grid">
            <button className="btn-action-test btn-match" onClick={() => handleScan('clear', true)} disabled={scanning}>
              <span>✨ Clear &amp; Matched</span>
              <small>Owner enrolled print</small>
            </button>
            <button className="btn-action-test btn-unclear" onClick={() => handleScan('unclear', false)} disabled={scanning}>
              <span>🌫️ Unclear Scan</span>
              <small>Smudged / Misplaced</small>
            </button>
            <button className="btn-action-test btn-mismatch" onClick={() => handleScan('clear', false)} disabled={scanning}>
              <span>❌ Mismatch Print</span>
              <small>Unrecognized finger</small>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

