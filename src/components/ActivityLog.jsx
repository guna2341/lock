export default function ActivityLog({ logs, onClear }) {
  return (
    <div className="activity-log-pane">
      <div className="log-title-row">
        <span>AUDIT TRAIL &amp; SYSTEM LOGS</span>
        <button className="btn-text-only" onClick={onClear}>Clear Log</button>
      </div>
      <div className="log-entries">
        {logs.map((entry, i) => (
          <div key={i} className="log-entry">
            <span className="log-time">[{entry.time}]</span>
            <span className={`log-text log-${entry.type}`}>{entry.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

