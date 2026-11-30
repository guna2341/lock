import { useState } from 'react';

export default function EmergencyCard({ onSubmit }) {
  const [code, setCode] = useState('');

  const handleSubmit = () => {
    onSubmit(code);
    setCode('');
  };

  return (
    <div className="step-card emergency-card">
      <div className="card-title text-emergency">
        <span>🛡️ Emergency Passcode Required</span>
      </div>
      <p className="alert-desc">
        Owner denied remote access. System remains locked. Emergency master
        passcode override is now permitted.
      </p>
      <div className="emergency-input-row">
        <input
          type="password"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Enter secret emergency passcode"
          maxLength={6}
          autoComplete="off"
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
        />
        <button className="btn-primary" onClick={handleSubmit}>Submit</button>
      </div>
      <small style={{ color: 'var(--text-dim)', fontSize: 10, marginTop: 4 }}>
        🔒 Master override code is confidential and known only to master keyholders.
      </small>
    </div>
  );
}

