import { useEffect, useState, useCallback } from 'react';
import { useSoundFX } from './hooks/useSoundFX';
import { useLockSystem } from './hooks/useLockSystem';
import { CORRECT_PIN } from './constants';

import Header from './components/Header';
import MobileTabBar from './components/MobileTabBar';
import StatusBar from './components/StatusBar';
import OledScreen from './components/OledScreen';
import AuthSelect from './components/AuthSelect';
import FingerprintScanner from './components/FingerprintScanner';
import Keypad from './components/Keypad';
import OwnerPhone from './components/OwnerPhone';
import EmergencyCard from './components/EmergencyCard';
import AccessGrantedCard from './components/AccessGrantedCard';
import Pseudocode from './components/Pseudocode';
import FlowchartPanel from './components/FlowchartPanel';

export default function App() {
  const { play, toggle, isEnabled } = useSoundFX();
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [mobileTab, setMobileTab] = useState('controls');
  const [scenario, setScenario] = useState('');

  const {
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
  } = useLockSystem(play);

  // Boot on mount
  useEffect(() => { bootSystem(); }, []);

  // Timer countdown watcher
  useEffect(() => {
    if (state.timerActive && state.timerSeconds <= 0) {
      onTimerExpired();
    }
  }, [state.timerSeconds, state.timerActive]);

  const handleToggleAudio = useCallback(() => {
    const now = toggle();
    setAudioEnabled(now);
  }, [toggle]);

  const handleReset = useCallback(() => {
    setScenario('');
    bootSystem();
  }, [bootSystem]);

  // ── Automated scenario runner ──────────────────────────────────────────────
  const runFailures = useCallback((count, then) => {
    let done = 0;
    const next = () => {
      if (done >= count) { if (then) then(); return; }
      setTimeout(() => {
        dispatch({ type: 'SET_PIN', pin: '0000' });
        setTimeout(() => { submitPasscode(); done++; if (done < count) setTimeout(next, 2600); else if (then) setTimeout(then, 1200); }, 500);
      }, 1000);
    };
    next();
  }, [dispatch, submitPasscode]);

  const handleScenario = useCallback((val) => {
    setScenario(val);
    if (!val) return;
    bootSystem();

    setTimeout(() => {
      switch (val) {
        case 'scenario_fp_success':
          chooseFingerprint();
          setTimeout(() => runFingerprintScan({ quality: 'clear', match: true }), 1000);
          setTimeout(() => endSession(), 4500);
          break;
        case 'scenario_fp_unclear':
          chooseFingerprint();
          setTimeout(() => runFingerprintScan({ quality: 'unclear', match: false }), 1000);
          setTimeout(() => runFingerprintScan({ quality: 'clear', match: true }), 4200);
          break;
        case 'scenario_fp_mismatch':
          chooseFingerprint();
          setTimeout(() => runFingerprintScan({ quality: 'clear', match: false }), 1000);
          setTimeout(() => {
            dispatch({ type: 'SET_PIN', pin: CORRECT_PIN });
            setTimeout(() => submitPasscode(), 600);
          }, 4200);
          break;
        case 'scenario_pass_direct':
          choosePasscode();
          setTimeout(() => { dispatch({ type: 'SET_PIN', pin: CORRECT_PIN }); setTimeout(() => submitPasscode(), 600); }, 1000);
          break;
        case 'scenario_pass_retry':
          choosePasscode();
          setTimeout(() => { dispatch({ type: 'SET_PIN', pin: '0000' }); setTimeout(() => submitPasscode(), 600); }, 1000);
          setTimeout(() => { dispatch({ type: 'SET_PIN', pin: CORRECT_PIN }); setTimeout(() => submitPasscode(), 600); }, 4200);
          break;
        case 'scenario_3fail_approve':
          choosePasscode();
          runFailures(3, () => setTimeout(ownerApprove, 1200));
          break;
        case 'scenario_3fail_emergency_ok':
          choosePasscode();
          runFailures(3, () => setTimeout(() => { ownerDeny(); setTimeout(() => submitEmergency('9999'), 1800); }, 1200));
          break;
        case 'scenario_3fail_lockout':
          choosePasscode();
          runFailures(3, () => setTimeout(() => { ownerDeny(); setTimeout(() => submitEmergency('1111'), 1800); }, 1200));
          break;
      }
    }, 1200);
  }, [bootSystem, chooseFingerprint, choosePasscode, runFingerprintScan, submitPasscode, endSession, ownerApprove, ownerDeny, submitEmergency, runFailures, dispatch]);

  // ── Active card renderer ──────────────────────────────────────────────────
  const renderActiveCard = () => {
    switch (state.activeCard) {
      case 'auth-select':
        return <AuthSelect onFingerprint={chooseFingerprint} onPasscode={choosePasscode} />;
      case 'fingerprint':
        return <FingerprintScanner onBack={backToAuth} onScan={runFingerprintScan} />;
      case 'passcode':
        return (
          <Keypad
            pinEntered={state.pinEntered}
            attempts={state.attempts}
            onDigit={appendPin}
            onClear={clearPin}
            onSubmit={submitPasscode}
          />
        );
      case 'owner':
        return <OwnerPhone onApprove={ownerApprove} onDeny={ownerDeny} />;
      case 'emergency':
        return <EmergencyCard onSubmit={submitEmergency} />;
      case 'access-granted':
        return <AccessGrantedCard onEndSession={endSession} />;
      default:
        return null;
    }
  };

  // ── Mobile tab visibility logic ───────────────────────────────────────────
  const showControls = mobileTab === 'controls' || mobileTab === 'logs';
  const showFlowchart = mobileTab === 'flowchart' || mobileTab === 'logs';
  const showPseudo = mobileTab === 'logs' || mobileTab === 'controls';

  return (
    <div className="app-container">
      <Header
        onReset={handleReset}
        onToggleAudio={handleToggleAudio}
        audioEnabled={audioEnabled}
        scenarioValue={scenario}
        onScenario={handleScenario}
      />

      <MobileTabBar activeTab={mobileTab} onTabChange={setMobileTab} />

      <main className="main-content" data-active-tab={mobileTab}>
        {/* Left Control Panel */}
        <section className="control-panel">

          {mobileTab !== 'logs' && (
            <>
              <StatusBar
                currentStep={state.currentStep}
                attempts={state.attempts}
                doorLocked={state.doorLocked}
              />

              <div className="device-chassis">
                <div className="chassis-header">
                  <span className="brand-label">APOLLO BIOMETRIC HARDWARE</span>
                  <span className="online-indicator">LIVE SIMULATOR</span>
                </div>

                <OledScreen
                  main={state.oled.main}
                  sub={state.oled.sub}
                  mode={state.oled.mode}
                  timerActive={state.timerActive}
                  timerSeconds={state.timerSeconds}
                  onSkipTimer={skipTimer}
                />

                {renderActiveCard()}
              </div>
            </>
          )}

          <Pseudocode activeLines={state.activeLines} />
        </section>

        {/* Right Flowchart Panel */}
        <FlowchartPanel
          currentStep={state.currentStep}
          visitedNodes={state.visitedNodes}
          visitedEdges={state.visitedEdges}
          activeEdge={state.activeEdge}
          logs={state.logs}
          onClearLogs={clearLogs}
        />
      </main>
    </div>
  );
}

