export default function AccessGrantedCard({ onEndSession }) {
  return (
    <div className="step-card success-card">
      <div className="card-title text-success">
        <span>🎉 ACCESS GRANTED</span>
      </div>
      <p className="success-desc">Door is UNLOCKED. Access session is active.</p>
      <button className="btn-lock-session" onClick={onEndSession}>
        🔐 End Session &amp; Lock Door
      </button>
    </div>
  );
}

