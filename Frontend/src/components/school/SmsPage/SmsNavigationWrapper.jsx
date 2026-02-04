// src/components/school/Sms/SmsNavigationWrapper.jsx
import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const SmsNavigationWrapper = ({ children }) => {
  const location = useLocation();

  // Highlight active link based on current path
  const isActive = (path) => location.pathname === path;

  return (
    <div>
      {/* Navigation Bar - same style as your original */}
      <nav
        style={{
          backgroundColor: '#1a237e',
          padding: '10px 20px',
          display: 'flex',
          gap: '20px',
          boxShadow: '0 2px 5px rgba(0,0,0,0.2)',
          marginBottom: '20px',
        }}
      >
        <Link
          to="/sms"
          style={{
            color: isActive('/sms') ? '#ffd700' : 'white',
            textDecoration: 'none',
            fontSize: '14px',
            fontWeight: '600',
            padding: '5px 10px',
            borderRadius: '4px',
            backgroundColor: isActive('/sms') ? 'rgba(255,255,255,0.15)' : 'transparent',
          }}
        >
          Send SMS
        </Link>

        <Link
          to="/sms/reports"
          style={{
            color: isActive('/sms/reports') ? '#ffd700' : 'white',
            textDecoration: 'none',
            fontSize: '14px',
            fontWeight: '600',
            padding: '5px 10px',
            borderRadius: '4px',
            backgroundColor: isActive('/sms/reports') ? 'rgba(255,255,255,0.15)' : 'transparent',
          }}
        >
          Delivery Reports
        </Link>

        <Link
          to="/sms/ledger"
          style={{
            color: isActive('/sms/ledger') ? '#ffd700' : 'white',
            textDecoration: 'none',
            fontSize: '14px',
            fontWeight: '600',
            padding: '5px 10px',
            borderRadius: '4px',
            backgroundColor: isActive('/sms/ledger') ? 'rgba(255,255,255,0.15)' : 'transparent',
          }}
        >
          SMS Ledger
        </Link>

        <Link
          to="/sms/purchase-history"
          style={{
            color: isActive('/sms/purchase-history') ? '#ffd700' : 'white',
            textDecoration: 'none',
            fontSize: '14px',
            fontWeight: '600',
            padding: '5px 10px',
            borderRadius: '4px',
            backgroundColor: isActive('/sms/purchase-history') ? 'rgba(255,255,255,0.15)' : 'transparent',
          }}
        >
          Purchase History
        </Link>
      </nav>

      {/* Render the actual page content */}
      <div className="main-content">{children}</div>
    </div>
  );
};

export default SmsNavigationWrapper;