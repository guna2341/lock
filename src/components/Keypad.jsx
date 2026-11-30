export default function Keypad({ pinEntered, attempts, onDigit, onClear, onSubmit }) {
  const dots = pinEntered.padEnd(4, '_').split('').join(' ');

  return (
    <div className="step-card">
      <div className="card-title">
        <span>Passcode Authentication</span>
        <span className="badge-attempts">Attempts: {attempts}/3</span>
      </div>

      <div className="pin-entry-display">
        <span className="pin-dots">{dots}</span>
        <button className="btn-pin-action" onClick={onClear}>Clear</button>
      </div>

      <div className="keypad-grid">
        {[1,2,3,4,5,6,7,8,9].map((n) => (
          <button key={n} className="key-btn" onClick={() => onDigit(String(n))}>{n}</button>
        ))}
        <button className="key-btn key-special" onClick={onClear}>✕</button>
        <button className="key-btn" onClick={() => onDigit('0')}>0</button>
        <button className="key-btn key-enter" onClick={onSubmit}>ENT</button>
      </div>
    </div>
  );
}

