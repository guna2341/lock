import { useEffect, useRef } from 'react';

export default function OledScreen({ main, sub, mode, timerActive, timerSeconds, onSkipTimer }) {
  const clockRef = useRef(null);
  const clockElRef = useRef(null);

  useEffect(() => {
    const update = () => {
      if (clockElRef.current)
        clockElRef.current.textContent = new Date().toTimeString().slice(0, 8);
    };
    update();
    clockRef.current = setInterval(update, 1000);
    return () => clearInterval(clockRef.current);
  }, []);

  const mins = String(Math.floor(timerSeconds / 60)).padStart(2, '0');
  const secs = String(timerSeconds % 60).padStart(2, '0');

  return (
    <div className="oled-screen">
      <div className="oled-header-line">
        <span>{mode}</span>
        <span ref={clockElRef} />
      </div>
      <div className="oled-body">
        <div className="oled-main-message">{main}</div>
        <div className="oled-sub-message">{sub}</div>
      </div>
      <div className="oled-progress-bar">
        <div className="oled-progress-fill" />
      </div>
      {timerActive && (
        <div className="timer-inline">
          <span className="timer-label">5-MIN LOCKOUT TIMER</span>
          <span className="timer-display">{mins}:{secs}</span>
          <button className="btn-small btn-timer-skip" onClick={onSkipTimer}>⏩ Fast Forward</button>
        </div>
      )}
    </div>
  );
}

