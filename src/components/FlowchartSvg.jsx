import { useEffect } from 'react';

const EDGES = [
  { id: 'edge-start-init',           d: 'M 500 50 L 500 90' },
  { id: 'edge-init-select',          d: 'M 500 150 L 500 190' },
  { id: 'edge-select-fp',            d: 'M 400 240 L 260 240 L 260 290' },
  { id: 'edge-select-pass',          d: 'M 600 240 L 740 240 L 740 290' },
  { id: 'edge-fp-scan-quality',      d: 'M 260 350 L 260 390' },
  { id: 'edge-quality-unclear',      d: 'M 170 440 L 90 440 L 90 490' },
  { id: 'edge-unclear-loop',         d: 'M 90 550 L 90 320 L 175 320' },
  { id: 'edge-quality-match',        d: 'M 260 490 L 260 560' },
  { id: 'edge-fpmatch-grant',        d: 'M 260 660 L 260 1260 L 415 1260' },
  { id: 'edge-fpmatch-redirect',     d: 'M 350 610 L 400 610' },
  { id: 'edge-redirect-passcode',    d: 'M 580 610 L 620 610 L 620 320 L 655 320' },
  { id: 'edge-pass-input-check',     d: 'M 740 350 L 740 400' },
  { id: 'edge-pass-correct-grant',   d: 'M 650 450 L 530 450 L 530 1220' },
  { id: 'edge-pass-inc',             d: 'M 740 500 L 740 550' },
  { id: 'edge-inc-checkattempts',    d: 'M 740 610 L 740 660' },
  { id: 'edge-attempts-retry',       d: 'M 830 710 L 920 710 L 920 320 L 825 320' },
  { id: 'edge-attempts-templock',    d: 'M 740 760 L 740 810' },
  { id: 'edge-templock-notify',      d: 'M 740 870 L 740 920' },
  { id: 'edge-notify-ownerdecide',   d: 'M 740 980 L 740 1020' },
  { id: 'edge-owner-approve',        d: 'M 650 1070 L 500 1070 L 500 1220' },
  { id: 'edge-owner-deny',           d: 'M 740 1120 L 740 1160' },
  { id: 'edge-emergency-opt-check',  d: 'M 740 1220 L 740 1260' },
  { id: 'edge-emergency-grant',      d: 'M 650 1310 L 615 1310 L 615 1250 L 585 1250' },
  { id: 'edge-emergency-lockout',    d: 'M 740 1360 L 740 1410' },
  { id: 'edge-grant-relock',         d: 'M 500 1280 L 500 1330' },
  { id: 'edge-relock-stop',          d: 'M 500 1390 L 500 1440' },
  { id: 'edge-lockout-stop',         d: 'M 740 1460 L 575 1460' },
];

function edgeClass(id, currentEdge, visitedEdges) {
  if (id === currentEdge) return 'flow-edge edge-active';
  if (visitedEdges.includes(id)) return 'flow-edge edge-visited';
  return 'flow-edge';
}

function arrowFor(id, currentEdge, visitedEdges) {
  if (id === currentEdge) return 'url(#arrow-active)';
  if (visitedEdges.includes(id)) return 'url(#arrow-active)';
  return 'url(#arrow-default)';
}

function nodeClass(step, currentStep, visitedNodes) {
  const base = 'flow-node';
  const shape =
    step === 'START' || step === 'STOP' ? 'node-terminal' :
    ['SELECT_AUTH','FP_QUALITY','FP_MATCH','CHECK_PASSCODE','CHECK_ATTEMPTS','OWNER_DECISION','EMERGENCY_PROMPT'].includes(step) ? 'node-decision' :
    ['FP_SCAN','INPUT_PASSCODE'].includes(step) ? 'node-io' :
    step === 'GRANT_ACCESS' ? 'node-success' :
    ['TEMP_LOCK','ACCESS_DENIED'].includes(step) ? 'node-alert' :
    'node-process';
  const state =
    step === currentStep ? 'node-active' :
    visitedNodes.includes(step) ? 'node-visited' : '';
  return [base, shape, state].filter(Boolean).join(' ');
}

export default function FlowchartSvg({ currentStep, visitedNodes, visitedEdges, activeEdge, viewportRef }) {

  useEffect(() => {
    if (!viewportRef?.current || !currentStep || currentStep === 'IDLE') return;
    const el = document.getElementById(`node-${currentStep}`);
    if (!el) return;
    const transform = el.getAttribute('transform');
    let y = 0;
    if (transform) {
      const m = /translate\([^,]+,([^)]+)\)/.exec(transform);
      if (m) y = parseFloat(m[1]);
    }
    viewportRef.current.scrollTo({ top: Math.max(0, y * 0.85 - 180), behavior: 'smooth' });
  }, [currentStep]);

  return (
    <svg id="flowSvg" viewBox="0 0 1000 1550" className="flow-svg" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <marker id="arrow-default" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#64748b"/>
        </marker>
        <marker id="arrow-active" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#00f2fe"/>
        </marker>
      </defs>

      {/* Edges */}
      <g className="edges-group">
        {EDGES.map(({ id, d }) => (
          <path
            key={id}
            id={id}
            className={edgeClass(id, activeEdge, visitedEdges)}
            d={d}
            markerEnd={arrowFor(id, activeEdge, visitedEdges)}
          />
        ))}
      </g>

      {/* Edge Labels */}
      <g className="edge-labels">
        <text x="320" y="230">Fingerprint</text>
        <text x="660" y="230">Passcode</text>
        <text x="120" y="430" className="lbl-warn">Unclear</text>
        <text x="270" y="525" className="lbl-succ">Clear</text>
        <text x="200" y="720" className="lbl-succ">Match (Yes)</text>
        <text x="400" y="600" className="lbl-fail">Mismatch (No)</text>
        <text x="590" y="440" className="lbl-succ">Correct (Yes)</text>
        <text x="750" y="530" className="lbl-fail">Wrong (No)</text>
        <text x="860" y="700" className="lbl-warn">&lt; 3</text>
        <text x="750" y="785" className="lbl-fail">= 3</text>
        <text x="580" y="1060" className="lbl-succ">Owner Approves</text>
        <text x="750" y="1145" className="lbl-fail">Owner Denies</text>
        <text x="610" y="1300" className="lbl-succ">Correct</text>
        <text x="750" y="1390" className="lbl-fail">Denied</text>
      </g>

      {/* Nodes */}
      <g className="nodes-group">
        <g id="node-START" className={nodeClass('START', currentStep, visitedNodes)} data-step="START" transform="translate(415, 10)">
          <rect rx="20" ry="20" width="170" height="40"/>
          <text x="85" y="25">START SYSTEM</text>
        </g>

        <g id="node-INIT" className={nodeClass('INIT', currentStep, visitedNodes)} data-step="INIT" transform="translate(370, 90)">
          <rect rx="6" ry="6" width="260" height="60"/>
          <text x="130" y="26">attempts = 0</text>
          <text x="130" y="46">door = LOCKED</text>
        </g>

        <g id="node-SELECT_AUTH" className={nodeClass('SELECT_AUTH', currentStep, visitedNodes)} data-step="SELECT_AUTH" transform="translate(500, 240)">
          <polygon points="0,-50 100,0 0,50 -100,0"/>
          <text x="0" y="-8">Select Auth</text>
          <text x="0" y="12">Method</text>
        </g>

        <g id="node-FP_SCAN" className={nodeClass('FP_SCAN', currentStep, visitedNodes)} data-step="FP_SCAN" transform="translate(175, 290)">
          <polygon points="15,0 170,0 155,60 0,60"/>
          <text x="85" y="27">Scan Fingerprint</text>
          <text x="85" y="47">(Check Quality)</text>
        </g>

        <g id="node-FP_QUALITY" className={nodeClass('FP_QUALITY', currentStep, visitedNodes)} data-step="FP_QUALITY" transform="translate(260, 440)">
          <polygon points="0,-50 90,0 0,50 -90,0"/>
          <text x="0" y="-8">Is Scan</text>
          <text x="0" y="12">Clear?</text>
        </g>

        <g id="node-FP_UNCLEAR" className={nodeClass('FP_UNCLEAR', currentStep, visitedNodes)} data-step="FP_UNCLEAR" transform="translate(10, 490)">
          <rect rx="6" ry="6" width="160" height="60"/>
          <text x="80" y="26">"Unable to scan"</text>
          <text x="80" y="46">Display &amp; Rescan</text>
        </g>

        <g id="node-FP_MATCH" className={nodeClass('FP_MATCH', currentStep, visitedNodes)} data-step="FP_MATCH" transform="translate(260, 610)">
          <polygon points="0,-50 90,0 0,50 -90,0"/>
          <text x="0" y="-8">Fingerprint</text>
          <text x="0" y="12">Matches?</text>
        </g>

        <g id="node-FP_MISMATCH" className={nodeClass('FP_MISMATCH', currentStep, visitedNodes)} data-step="FP_MISMATCH" transform="translate(400, 580)">
          <rect rx="6" ry="6" width="180" height="60"/>
          <text x="90" y="25">"FP Mismatch"</text>
          <text x="90" y="45">→ Passcode</text>
        </g>

        <g id="node-INPUT_PASSCODE" className={nodeClass('INPUT_PASSCODE', currentStep, visitedNodes)} data-step="INPUT_PASSCODE" transform="translate(655, 290)">
          <polygon points="15,0 170,0 155,60 0,60"/>
          <text x="85" y="27">Input Passcode</text>
          <text x="85" y="47">(attempts &lt; 3)</text>
        </g>

        <g id="node-CHECK_PASSCODE" className={nodeClass('CHECK_PASSCODE', currentStep, visitedNodes)} data-step="CHECK_PASSCODE" transform="translate(740, 450)">
          <polygon points="0,-50 90,0 0,50 -90,0"/>
          <text x="0" y="-8">Passcode</text>
          <text x="0" y="12">Correct?</text>
        </g>

        <g id="node-INC_ATTEMPTS" className={nodeClass('INC_ATTEMPTS', currentStep, visitedNodes)} data-step="INC_ATTEMPTS" transform="translate(640, 550)">
          <rect rx="6" ry="6" width="200" height="60"/>
          <text x="100" y="26">Incorrect Passcode</text>
          <text x="100" y="46">attempts = attempts + 1</text>
        </g>

        <g id="node-CHECK_ATTEMPTS" className={nodeClass('CHECK_ATTEMPTS', currentStep, visitedNodes)} data-step="CHECK_ATTEMPTS" transform="translate(740, 710)">
          <polygon points="0,-50 90,0 0,50 -90,0"/>
          <text x="0" y="-8">attempts</text>
          <text x="0" y="12">= 3 ?</text>
        </g>

        <g id="node-TEMP_LOCK" className={nodeClass('TEMP_LOCK', currentStep, visitedNodes)} data-step="TEMP_LOCK" transform="translate(630, 810)">
          <rect rx="6" ry="6" width="220" height="60"/>
          <text x="110" y="26">TEMPORARILY LOCK</text>
          <text x="110" y="46">System Locked Out</text>
        </g>

        <g id="node-NOTIFY_OWNER" className={nodeClass('NOTIFY_OWNER', currentStep, visitedNodes)} data-step="NOTIFY_OWNER" transform="translate(615, 920)">
          <rect rx="6" ry="6" width="250" height="60"/>
          <text x="125" y="25">Send Notification to Owner</text>
          <text x="125" y="45">Wait 5 min &amp; Re-enable Entry</text>
        </g>

        <g id="node-OWNER_DECISION" className={nodeClass('OWNER_DECISION', currentStep, visitedNodes)} data-step="OWNER_DECISION" transform="translate(740, 1070)">
          <polygon points="0,-50 90,0 0,50 -90,0"/>
          <text x="0" y="-8">Owner</text>
          <text x="0" y="12">Approves?</text>
        </g>

        <g id="node-KEEP_LOCKED" className={nodeClass('KEEP_LOCKED', currentStep, visitedNodes)} data-step="KEEP_LOCKED" transform="translate(615, 1160)">
          <rect rx="6" ry="6" width="250" height="60"/>
          <text x="125" y="25">Keep Door LOCKED</text>
          <text x="125" y="45">Allow Emergency Passcode</text>
        </g>

        <g id="node-EMERGENCY_PROMPT" className={nodeClass('EMERGENCY_PROMPT', currentStep, visitedNodes)} data-step="EMERGENCY_PROMPT" transform="translate(740, 1310)">
          <polygon points="0,-50 90,0 0,50 -90,0"/>
          <text x="0" y="-8">Emergency Pass</text>
          <text x="0" y="12">Valid?</text>
        </g>

        <g id="node-GRANT_ACCESS" className={nodeClass('GRANT_ACCESS', currentStep, visitedNodes)} data-step="GRANT_ACCESS" transform="translate(415, 1220)">
          <rect rx="8" ry="8" width="170" height="60"/>
          <text x="85" y="25">GRANT ACCESS</text>
          <text x="85" y="45">UNLOCK Door</text>
        </g>

        <g id="node-LOCK_AFTER_SESSION" className={nodeClass('LOCK_AFTER_SESSION', currentStep, visitedNodes)} data-step="LOCK_AFTER_SESSION" transform="translate(395, 1330)">
          <rect rx="6" ry="6" width="210" height="60"/>
          <text x="105" y="25">Lock Door After</text>
          <text x="105" y="45">Access Session</text>
        </g>

        <g id="node-ACCESS_DENIED" className={nodeClass('ACCESS_DENIED', currentStep, visitedNodes)} data-step="ACCESS_DENIED" transform="translate(650, 1410)">
          <rect rx="6" ry="6" width="180" height="50"/>
          <text x="90" y="30">ACCESS DENIED</text>
        </g>

        <g id="node-STOP" className={nodeClass('STOP', currentStep, visitedNodes)} data-step="STOP" transform="translate(425, 1440)">
          <rect rx="20" ry="20" width="150" height="40"/>
          <text x="75" y="25">STOP</text>
        </g>
      </g>
    </svg>
  );
}

