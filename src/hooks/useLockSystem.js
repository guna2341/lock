import { useReducer, useRef, useCallback } from 'react';
import { CORRECT_PIN, EMERGENCY_PIN, NODE_LINE_MAP } from '../constants';

const initialState = {
  currentStep: 'IDLE',
  attempts: 0,
  doorLocked: true,
  pinEntered: '',
  visitedNodes: [],
  visitedEdges: [],
  activeCard: 'auth-select',       // 'auth-select' | 'fingerprint' | 'passcode' | 'owner' | 'emergency' | 'access-granted' | null
  oled: { main: 'SYSTEM READY', sub: 'Select auth method', mode: 'STANDBY' },
  logs: [],
  timerActive: false,
  timerSeconds: 300,
  activeEdge: null,
  activeLines: [],
};

function reducer(state, action) {
  switch (action.type) {
    case 'TRANSITION': {
      const { step, edge, log, logType = 'info', oled, card, doorLocked } = action;
      const lines = NODE_LINE_MAP[step] || [];
      const newVisitedNodes = state.visitedNodes.includes(step)
        ? state.visitedNodes
        : [...state.visitedNodes, step];
      const newVisitedEdges = edge && !state.visitedEdges.includes(edge)
        ? [...state.visitedEdges, edge]
        : state.visitedEdges;
      const newLogs = log
        ? [{ text: log, type: logType, time: new Date().toTimeString().slice(0, 8) }, ...state.logs]
        : state.logs;

      return {
        ...state,
        currentStep: step,
        visitedNodes: newVisitedNodes,
        visitedEdges: newVisitedEdges,
        activeEdge: edge || state.activeEdge,
        activeLines: lines,
        logs: newLogs,
        ...(oled ? { oled } : {}),
        ...(card !== undefined ? { activeCard: card } : {}),
        ...(doorLocked !== undefined ? { doorLocked } : {}),
      };
    }
    case 'SET_PIN':
      return { ...state, pinEntered: action.pin };
    case 'INC_ATTEMPTS':
      return { ...state, attempts: state.attempts + 1 };
    case 'RESET_ATTEMPTS':
      return { ...state, attempts: 0 };
    case 'START_TIMER':
      return { ...state, timerActive: true, timerSeconds: 300 };
    case 'TICK_TIMER':
      return { ...state, timerSeconds: Math.max(0, state.timerSeconds - 1) };
    case 'STOP_TIMER':
      return { ...state, timerActive: false, timerSeconds: 300 };
    case 'SKIP_TIMER':
      return { ...state, timerSeconds: 1 };
    case 'ADD_LOG':
      return {
        ...state,
        logs: [
          { text: action.text, type: action.logType || 'info', time: new Date().toTimeString().slice(0, 8) },
          ...state.logs,
        ],
      };
    case 'CLEAR_LOGS':
      return { ...state, logs: [] };
    case 'RESET':
      return { ...initialState, currentStep: 'IDLE' };
    default:
      return state;
  }
}

export function useLockSystem(play) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const timerRef = useRef(null);

  // ─── Core transition helper ───────────────────────────────────────────────
  const go = useCallback((step, edge, log, logType, oled, card, doorLocked) => {
    dispatch({ type: 'TRANSITION', step, edge, log, logType, oled, card, doorLocked });
  }, []);

  // ─── Boot sequence ────────────────────────────────────────────────────────
  const bootSystem = useCallback(() => {
    dispatch({ type: 'RESET' });
    clearInterval(timerRef.current);

    setTimeout(() => {
      go('START', null, 'System boot initialized.', 'info',
        { main: 'SYSTEM START', sub: 'Initializing…', mode: 'BOOT' });
      setTimeout(() => {
        go('INIT', 'edge-start-init', 'attempts = 0, door = LOCKED', 'info',
          { main: 'INITIALIZING', sub: 'Setting default state', mode: 'BOOT' });
        setTimeout(() => {
          go('SELECT_AUTH', 'edge-init-select', 'Waiting for auth method selection.', 'info',
            { main: 'SELECT AUTH', sub: 'Fingerprint or Passcode', mode: 'READY' },
            'auth-select');
        }, 600);
      }, 500);
    }, 50);
  }, [go]);

  // ─── Fingerprint ─────────────────────────────────────────────────────────
  const chooseFingerprint = useCallback(() => {
    play('click');
    go('FP_SCAN', 'edge-select-fp', 'User selected Fingerprint.', 'info',
      { main: 'SCAN FINGERPRINT', sub: 'Place finger on scanner', mode: 'BIOMETRIC' },
      'fingerprint');
  }, [go, play]);

  const runFingerprintScan = useCallback(({ quality, match }) => {
    play('scan');
    go('FP_QUALITY', 'edge-fp-scan-quality', 'Checking scan quality…');

    setTimeout(() => {
      if (quality === 'unclear') {
        play('warning');
        go('FP_UNCLEAR', 'edge-quality-unclear', 'Scan unclear. Guidance shown.', 'warn',
          { main: 'UNABLE TO SCAN', sub: 'Clean sensor & rescan', mode: 'WARNING' },
          'fingerprint');
        setTimeout(() => {
          go('FP_SCAN', 'edge-unclear-loop', 'Loopback: re-scan fingerprint.');
        }, 1200);
      } else {
        go('FP_MATCH', 'edge-quality-match', 'Scan clear. Checking database match…');
        setTimeout(() => {
          if (match) {
            grantAccess('edge-fpmatch-grant', 'Fingerprint matched enrolled template.');
          } else {
            play('warning');
            go('FP_MISMATCH', 'edge-fpmatch-redirect', 'Fingerprint mismatch. Redirecting…', 'err',
              { main: 'FP MISMATCH', sub: 'Redirecting to passcode…', mode: 'DENIED' });
            setTimeout(() => {
              go('INPUT_PASSCODE', 'edge-redirect-passcode', 'Switched to Passcode after FP mismatch.', 'info',
                { main: 'ENTER PASSCODE', sub: 'Enter authorized PIN', mode: 'KEYPAD' },
                'passcode');
              dispatch({ type: 'RESET_ATTEMPTS' });
            }, 1200);
          }
        }, 800);
      }
    }, 700);
  }, [go, play]);

  // ─── Passcode ─────────────────────────────────────────────────────────────
  const choosePasscode = useCallback(() => {
    play('click');
    go('INPUT_PASSCODE', 'edge-select-pass', 'User selected Passcode.', 'info',
      { main: 'ENTER PASSCODE', sub: 'Use keypad below', mode: 'KEYPAD' },
      'passcode');
    dispatch({ type: 'RESET_ATTEMPTS' });
  }, [go, play]);

  const appendPin = useCallback((digit) => {
    play('click');
    dispatch({ type: 'SET_PIN', pin: state.pinEntered.length < 4 ? state.pinEntered + digit : state.pinEntered });
  }, [play, state.pinEntered]);

  const clearPin = useCallback(() => {
    play('click');
    dispatch({ type: 'SET_PIN', pin: '' });
  }, [play]);

  const submitPasscode = useCallback(() => {
    if (!state.pinEntered) return;
    play('click');
    const entered = state.pinEntered;
    dispatch({ type: 'SET_PIN', pin: '' });

    go('CHECK_PASSCODE', 'edge-pass-input-check', `Verifying passcode…`, 'info',
      { main: 'VERIFYING PIN', sub: 'Processing…', mode: 'KEYPAD' });

    setTimeout(() => {
      if (entered === CORRECT_PIN) {
        grantAccess('edge-pass-correct-grant', 'Passcode verified successfully.');
      } else {
        play('warning');
        dispatch({ type: 'INC_ATTEMPTS' });
        const newAttempts = state.attempts + 1;

        go('INC_ATTEMPTS', 'edge-pass-inc', `Incorrect passcode. Attempts: ${newAttempts}`, 'warn',
          { main: 'PIN INCORRECT', sub: `Failed attempt ${newAttempts} of 3`, mode: 'ERROR' });

        setTimeout(() => {
          go('CHECK_ATTEMPTS', 'edge-inc-checkattempts', `Checking: attempts(${newAttempts}) = 3?`);
          setTimeout(() => {
            if (newAttempts < 3) {
              go('INPUT_PASSCODE', 'edge-attempts-retry', `Attempts < 3. Retry.`, 'info',
                { main: 'ENTER PASSCODE', sub: `Attempt ${newAttempts + 1} of 3`, mode: 'KEYPAD' },
                'passcode');
            } else {
              handleLockout();
            }
          }, 700);
        }, 700);
      }
    }, 600);
  }, [go, play, state.pinEntered, state.attempts]);

  // ─── Lockout ──────────────────────────────────────────────────────────────
  const handleLockout = useCallback(() => {
    play('alarm');
    go('TEMP_LOCK', 'edge-attempts-templock', '3 failures! Temporarily locking.', 'err',
      { main: 'SYSTEM LOCKED', sub: 'Repeated failure lockout', mode: 'LOCKOUT' });

    setTimeout(() => {
      go('NOTIFY_OWNER', 'edge-templock-notify', 'Alert sent to owner. 5-min timer started.', 'err',
        { main: 'ALERT SENT', sub: 'Waiting for owner response', mode: 'LOCKOUT' },
        'owner');
      dispatch({ type: 'START_TIMER' });

      timerRef.current = setInterval(() => {
        dispatch({ type: 'TICK_TIMER' });
      }, 1000);
    }, 1000);
  }, [go, play]);

  const skipTimer = useCallback(() => {
    dispatch({ type: 'SKIP_TIMER' });
  }, []);

  // ─── When timer hits 0 — called from component useEffect ─────────────────
  const onTimerExpired = useCallback(() => {
    clearInterval(timerRef.current);
    dispatch({ type: 'STOP_TIMER' });
    dispatch({ type: 'RESET_ATTEMPTS' });
    go('INPUT_PASSCODE', 'edge-notify-ownerdecide', '5-min elapsed. Passcode re-enabled.', 'info',
      { main: 'TIMER ELAPSED', sub: 'Passcode re-enabled', mode: 'READY' },
      'passcode');
  }, [go]);

  // ─── Owner decision ───────────────────────────────────────────────────────
  const ownerApprove = useCallback(() => {
    play('click');
    clearInterval(timerRef.current);
    dispatch({ type: 'STOP_TIMER' });
    go('OWNER_DECISION', 'edge-notify-ownerdecide', 'Owner: APPROVE.', 'succ',
      { main: 'REMOTE APPROVAL', sub: 'Owner authorized access', mode: 'GRANTED' });
    setTimeout(() => grantAccess('edge-owner-approve', 'Owner approved remotely.'), 800);
  }, [go, play]);

  const ownerDeny = useCallback(() => {
    play('warning');
    clearInterval(timerRef.current);
    dispatch({ type: 'STOP_TIMER' });
    go('OWNER_DECISION', 'edge-notify-ownerdecide', 'Owner: DENY.', 'err',
      { main: 'ACCESS REJECTED', sub: 'Owner rejected request', mode: 'DENIED' });
    setTimeout(() => {
      go('KEEP_LOCKED', 'edge-owner-deny', 'Door kept locked. Emergency option enabled.', 'err',
        { main: 'DOOR LOCKED', sub: 'Enter emergency code', mode: 'LOCKOUT' },
        'emergency');
    }, 800);
  }, [go, play]);

  // ─── Emergency ────────────────────────────────────────────────────────────
  const submitEmergency = useCallback((code) => {
    if (!code) return;
    play('click');
    go('EMERGENCY_PROMPT', 'edge-emergency-opt-check', 'Checking Emergency Master Code [••••]…', 'info',
      { main: 'CHECKING MASTER', sub: 'Emergency override check', mode: 'OVERRIDE' });

    setTimeout(() => {
      if (code === EMERGENCY_PIN) {
        grantAccess('edge-emergency-grant', 'Emergency override verified.');
      } else {
        play('alarm');
        go('ACCESS_DENIED', 'edge-emergency-lockout', 'Invalid emergency code! Access denied.', 'err',
          { main: 'ACCESS DENIED', sub: 'Permanent session lockout', mode: 'ALERT' },
          null);
        setTimeout(() => {
          go('STOP', 'edge-lockout-stop', 'System halted in locked state.',
            'err', { main: 'SYSTEM HALTED', sub: 'Door remains locked', mode: 'STANDBY' });
        }, 1200);
      }
    }, 800);
  }, [go, play]);

  // ─── Grant Access ─────────────────────────────────────────────────────────
  const grantAccess = useCallback((edge, log) => {
    play('success');
    go('GRANT_ACCESS', edge, log, 'succ',
      { main: 'ACCESS GRANTED', sub: 'Door unlocked. Welcome.', mode: 'UNLOCKED' },
      'access-granted', false);
  }, [go, play]);

  // ─── End session ─────────────────────────────────────────────────────────
  const endSession = useCallback(() => {
    play('click');
    go('LOCK_AFTER_SESSION', 'edge-grant-relock', 'User exited. Relocking door.', 'info',
      { main: 'DOOR RELOCKED', sub: 'Session completed', mode: 'SECURED' },
      null, true);
    setTimeout(() => {
      go('STOP', 'edge-relock-stop', 'System reached STOP. Security cycle complete.', 'info',
        { main: 'SYSTEM STANDBY', sub: 'Ready for next user', mode: 'STANDBY' });
    }, 1000);
  }, [go, play]);

  const backToAuth = useCallback(() => {
    play('click');
    go('SELECT_AUTH', null, 'Returned to auth selection.', 'info',
      { main: 'SELECT AUTH', sub: 'Fingerprint or Passcode', mode: 'READY' },
      'auth-select');
  }, [go, play]);

  const clearLogs = useCallback(() => dispatch({ type: 'CLEAR_LOGS' }), []);

  return {
    state,
    bootSystem,
    chooseFingerprint,
    choosePasscode,
    runFingerprintScan,
    appendPin,
    clearPin,
    submitPasscode,
    skipTimer,
    onTimerExpired,
    ownerApprove,
    ownerDeny,
    submitEmergency,
    endSession,
    backToAuth,
    clearLogs,
    dispatch,
  };
}

