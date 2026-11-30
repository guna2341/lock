export default function MobileTabBar({ activeTab, onTabChange }) {
  const tabs = [
    { id: 'controls',  icon: '🎮', label: 'Hardware & Keys' },
    { id: 'flowchart', icon: '📊', label: 'Live Flowchart' },
    { id: 'logs',      icon: '📜', label: 'Code & Logs' },
  ];
  return (
    <nav className="mobile-tab-bar" aria-label="Mobile View Switcher">
      {tabs.map((t) => (
        <button
          key={t.id}
          className={`mobile-tab-btn${activeTab === t.id ? ' active' : ''}`}
          onClick={() => onTabChange(t.id)}
        >
          <span className="tab-icon">{t.icon}</span>
          <span>{t.label}</span>
        </button>
      ))}
    </nav>
  );
}

