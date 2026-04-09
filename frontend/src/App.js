import React, { useState } from 'react';
import Dashboard from './pages/Dashboard';
import Medicines from './pages/Medicines';
import Suppliers from './pages/Suppliers';
import Patients from './pages/Patients';
import Orders from './pages/Orders';

const NAV = [
  { key: 'dashboard', label: 'Dashboard', icon: '📊' },
  { key: 'medicines', label: 'Medicines',  icon: '💊' },
  { key: 'suppliers', label: 'Suppliers',  icon: '🏭' },
  { key: 'patients',  label: 'Patients',   icon: '🧑‍⚕️' },
  { key: 'orders',    label: 'Orders',     icon: '🧾' },
];

export default function App() {
  const [page, setPage] = useState('dashboard');
  const [toasts, setToasts] = useState([]);

  const toast = (msg, type = 'success') => {
    const id = Date.now();
    setToasts(t => [...t, { id, msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3000);
  };

  const renderPage = () => {
    const props = { toast };
    switch (page) {
      case 'dashboard': return <Dashboard {...props} />;
      case 'medicines': return <Medicines {...props} />;
      case 'suppliers': return <Suppliers {...props} />;
      case 'patients':  return <Patients  {...props} />;
      case 'orders':    return <Orders    {...props} />;
      default:          return <Dashboard {...props} />;
    }
  };

  return (
    <div className="app-shell">
      {/* TOP NAVBAR */}
      <header className="topnav">
        <div className="topnav-brand">
          <span className="brand-icon">⚕️</span>
          <span className="brand-text">Medi<span>Vault</span></span>
        </div>

        <nav className="topnav-links">
          {NAV.map(item => (
            <button
              key={item.key}
              className={`topnav-item ${page === item.key ? 'active' : ''}`}
              onClick={() => setPage(item.key)}
            >
              <span className="topnav-icon">{item.icon}</span>
              <span>{item.label}</span>
              {page === item.key && <span className="topnav-indicator" />}
            </button>
          ))}
        </nav>

        <div className="topnav-right">
          <div className="topnav-user">
            <div className="topnav-avatar">A</div>
            <span className="topnav-username">Admin</span>
          </div>
        </div>
      </header>

      {/* PAGE CONTENT */}
      <main className="main-content">
        {renderPage()}
      </main>

      {/* TOASTS */}
      <div className="toast-container">
        {toasts.map(t => (
          <div key={t.id} className={`toast ${t.type === 'error' ? 'error' : ''}`}>
            {t.type === 'success' ? '✅' : '❌'} {t.msg}
          </div>
        ))}
      </div>
    </div>
  );
}
