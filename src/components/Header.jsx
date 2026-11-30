import { SCENARIOS } from '../constants';

export default function Header({ onReset, onToggleAudio, audioEnabled, scenarioValue, onScenario }) {
  return (
    <header className="top-nav">
      <div className="logo-group">
        <div className="status-pulse-badge">
          <span className="pulse-dot" />
          <span className="logo-title">SECURE-LOCK PRO // FLOW ENGINE</span>
        </div>
        <span className="sub-text">Interactive Algorithm &amp; Dynamic Flow of Control Visualizer</span>
      </div>

      <div className="header-actions">
        <div className="preset-dropdown-wrap">
          <label htmlFor="scenarioSelector">Quick Scenarios:</label>
          <select
            id="scenarioSelector"
            value={scenarioValue}
            onChange={(e) => onScenario(e.target.value)}
          >
            <option value="">-- Choose a Demo Scenario --</option>
            {SCENARIOS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>
        <button className="btn-icon" onClick={onToggleAudio}>
          {audioEnabled ? '🔊 Audio' : '🔇 Muted'}
        </button>
        <button className="btn-primary-outline" onClick={onReset}>↺ Reset System</button>
      </div>
    </header>
  );
}

