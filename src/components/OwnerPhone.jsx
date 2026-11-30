export default function OwnerPhone({ onApprove, onDeny }) {
  return (
    <div className="step-card alert-card">
      <div className="card-title text-alert">
        <span>🚨 Security Alert: Repeated Failures</span>
      </div>
      <p className="alert-desc">
        3 incorrect passcode attempts detected. System temporarily locked.
        Mobile notification dispatched to owner.
      </p>
      <div className="owner-phone-mockup">
        <div className="phone-screen">
          <div className="phone-bar">
            <span>Owner Smartphone</span>
            <span>5G 98%</span>
          </div>
          <div className="phone-notif-box">
            <div className="notif-title">🔔 Apollo Security Alert</div>
            <div className="notif-body">
              Unknown user failed passcode 3 times at Front Door. Authorize unlock?
            </div>
            <div className="phone-actions">
              <button className="btn-phone-approve" onClick={onApprove}>✓ Approve Access</button>
              <button className="btn-phone-deny" onClick={onDeny}>✕ Deny Access</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

