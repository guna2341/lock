import { useRef, useState } from 'react';
import FlowchartSvg from './FlowchartSvg';
import ActivityLog from './ActivityLog';

export default function FlowchartPanel({ currentStep, visitedNodes, visitedEdges, activeEdge, logs, onClearLogs }) {
  const viewportRef = useRef(null);
  const [zoom, setZoom] = useState(0.85);
  const isPanning = useRef(false);
  const startPos = useRef({ x: 0, y: 0, sl: 0, st: 0 });

  const applyZoom = (z) => setZoom(Math.max(0.3, Math.min(1.5, z)));

  const onMouseDown = (e) => {
    if (e.target.closest('.flow-node')) return;
    isPanning.current = true;
    startPos.current = {
      x: e.pageX - viewportRef.current.offsetLeft,
      y: e.pageY - viewportRef.current.offsetTop,
      sl: viewportRef.current.scrollLeft,
      st: viewportRef.current.scrollTop,
    };
  };
  const onMouseMove = (e) => {
    if (!isPanning.current) return;
    e.preventDefault();
    const { x, y, sl, st } = startPos.current;
    viewportRef.current.scrollLeft = sl - (e.pageX - viewportRef.current.offsetLeft - x);
    viewportRef.current.scrollTop  = st - (e.pageY - viewportRef.current.offsetTop  - y);
  };
  const stopPan = () => { isPanning.current = false; };

  // Touch pan
  const touchStart = useRef({ x: 0, y: 0, sl: 0, st: 0 });
  const onTouchStart = (e) => {
    if (e.touches.length !== 1) return;
    touchStart.current = {
      x: e.touches[0].pageX, y: e.touches[0].pageY,
      sl: viewportRef.current.scrollLeft, st: viewportRef.current.scrollTop,
    };
  };
  const onTouchMove = (e) => {
    if (e.touches.length !== 1) return;
    const { x, y, sl, st } = touchStart.current;
    viewportRef.current.scrollLeft = sl - (e.touches[0].pageX - x);
    viewportRef.current.scrollTop  = st - (e.touches[0].pageY - y);
  };

  return (
    <section className="flowchart-section">
      <div className="flowchart-header">
        <div className="flowchart-title-area">
          <h2>SYSTEM FLOWCHART</h2>
          <span className="flowchart-subtitle">Real-time control flow highlight</span>
        </div>
        <div className="flowchart-controls">
          <button className="btn-canvas-ctrl" onClick={() => applyZoom(zoom + 0.1)}>+</button>
          <button className="btn-canvas-ctrl" onClick={() => applyZoom(zoom - 0.1)}>−</button>
          <button className="btn-canvas-ctrl" onClick={() => { applyZoom(0.85); viewportRef.current?.scrollTo({ top: 0, left: 100, behavior: 'smooth' }); }}>Fit</button>
          <div className="legend-badge">
            <span className="legend-dot active-dot" /> Active
            <span className="legend-dot visited-dot" /> Visited
          </div>
        </div>
      </div>

      <div
        className="flowchart-viewport"
        ref={viewportRef}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={stopPan}
        onMouseLeave={stopPan}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
      >
        <div
          className="flowchart-container"
          style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}
        >
          <FlowchartSvg
            currentStep={currentStep}
            visitedNodes={visitedNodes}
            visitedEdges={visitedEdges}
            activeEdge={activeEdge}
            viewportRef={viewportRef}
          />
        </div>
      </div>

      <ActivityLog logs={logs} onClear={onClearLogs} />
    </section>
  );
}

