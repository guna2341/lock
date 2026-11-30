export default function AuthSelect({ onFingerprint, onPasscode }) {
  return (
    <div className="step-card active-card">
      <div className="card-title">1. Select Authentication Method</div>
      <div className="auth-buttons-grid">
        <button className="auth-choice-btn" onClick={onFingerprint}>
          <span className="choice-icon">👆</span>
          <span className="choice-title">Fingerprint</span>
          <span className="choice-desc">Biometric Scanner</span>
        </button>
        <button className="auth-choice-btn" onClick={onPasscode}>
          <span className="choice-icon">🔢</span>
          <span className="choice-title">Passcode</span>
          <span className="choice-desc">Keypad Entry</span>
        </button>
      </div>
    </div>
  );
}

