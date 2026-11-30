export default function StatusBar({ currentStep, attempts, doorLocked }) {
  return (
    <div className="system-status-card">
      <div className="status-indicator-row">
        <div className="status-chip">
          <span className="chip-icon">🔒</span>
          <span className="chip-label">DOOR:</span>
          <span className={`chip-value ${doorLocked ? 'status-locked' : 'status-unlocked'}`}>
            {doorLocked ? 'LOCKED' : 'UNLOCKED'}
          </span>
        </div>
        <div className="status-chip">
          <span className="chip-icon">⚠️</span>
          <span className="chip-label">ATTEMPTS:</span>
          <span className="chip-value" style={{ color: attempts === 3 ? 'var(--accent-rose)' : attempts > 0 ? 'var(--accent-amber)' : 'var(--accent-cyan)' }}>
            {attempts} / 3
          </span>
        </div>
        <div className="status-chip">
          <span className="chip-icon">⚡</span>
          <span className="chip-label">STEP:</span>
          <span className="chip-value">{currentStep.replace(/_/g, ' ')}</span>
        </div>
      </div>

      {/* Lock graphic */}
      <div className={`lock-graphic-container${!doorLocked ? ' unlocked' : ''}`}>
        <div className="bolt-status">
          <span className="bolt-icon">{doorLocked ? '🔒' : '🔓'}</span>
          <span className="bolt-text" style={{ color: doorLocked ? 'var(--accent-rose)' : 'var(--accent-emerald)' }}>
            {doorLocked ? 'SECURED' : 'UNLOCKED'}
          </span>
        </div>
      </div>
    </div>
  );
}

