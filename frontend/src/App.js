import React from "react";
import Dashboard from "./Dashboard.jsx";
import TransactionScore from "./TransactionScore.js";
import Sidebar from "./components/Sidebar";
import "./index.css";

function App() {
  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg-primary)',
      color: 'var(--text-primary)'
    }}>
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Content Area */}
      <main>
        {/* Background Gradient Orbs */}
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          overflow: 'hidden',
          zIndex: -1,
          pointerEvents: 'none'
        }}>
          <div style={{
            position: 'absolute',
            top: '10%',
            right: '20%',
            width: '500px',
            height: '500px',
            background: 'radial-gradient(circle, rgba(99, 102, 241, 0.15) 0%, transparent 70%)',
            filter: 'blur(60px)'
          }} />
          <div style={{
            position: 'absolute',
            bottom: '10%',
            left: '15%',
            width: '400px',
            height: '400px',
            background: 'radial-gradient(circle, rgba(139, 92, 246, 0.15) 0%, transparent 70%)',
            filter: 'blur(60px)'
          }} />
          <div style={{
            position: 'absolute',
            top: '50%',
            right: '40%',
            width: '300px',
            height: '300px',
            background: 'radial-gradient(circle, rgba(6, 182, 212, 0.1) 0%, transparent 70%)',
            filter: 'blur(60px)'
          }} />
        </div>

        {/* Dashboard Section */}
        <Dashboard />

        {/* Divider */}
        <div style={{ marginLeft: '280px', padding: '0 2rem' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            margin: '3rem 0'
          }}>
            <div style={{
              flex: 1,
              height: '1px',
              background: 'linear-gradient(to right, transparent, var(--glass-border), transparent)'
            }} />
            <span style={{
              color: 'var(--text-muted)',
              fontSize: '0.875rem',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.1em'
            }}>
              Analysis Tools
            </span>
            <div style={{
              flex: 1,
              height: '1px',
              background: 'linear-gradient(to left, transparent, var(--glass-border), transparent)'
            }} />
          </div>
        </div>

        {/* Transaction Score Section */}
        <TransactionScore />

        {/* Footer Spacing */}
        <div style={{ height: '4rem' }} />
      </main>
    </div>
  );
}

export default App;