import { useEffect, useRef } from 'react';
import { PSEUDOCODE_LINES } from '../constants';

export default function Pseudocode({ activeLines }) {
  const activeRef = useRef(null);

  useEffect(() => {
    if (activeRef.current) {
      activeRef.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [activeLines]);

  return (
    <div className="pseudocode-container">
      <div className="pseudocode-header">
        <span>ALGORITHM PSEUDOCODE TRACKER</span>
        <span className="active-line-badge">
          {activeLines.length ? `Line: ${activeLines.join(', ')}` : 'Line: —'}
        </span>
      </div>
      <pre className="pseudocode-body">
        {PSEUDOCODE_LINES.map((line, i) => {
          const lineNum = i + 1;
          const isActive = activeLines.includes(lineNum);
          return (
            <span
              key={lineNum}
              className={`code-line${isActive ? ' active' : ''}`}
              ref={isActive ? activeRef : null}
            >
              {line}
            </span>
          );
        })}
      </pre>
    </div>
  );
}

