import React, { useState, useEffect } from 'react';
import './SalesHome.css';

const API_BASE = "http://localhost:5000/api";

const SalesHome = () => {
    const [stats, setStats] = useState({
        pending: 0,
        approved: 0,
        rejected: 0,
        total: 0
    });
    const [user, setUser] = useState({ name: "" });

    useEffect(() => {
        const userData = JSON.parse(localStorage.getItem('currentUser'));
        if (userData) {
            setUser(userData);
            fetch(`${API_BASE}/sales-executives/${userData.id}/stats`)
                .then(r => r.json())
                .then(res => setStats(res))
                .catch(err => console.error("Error fetching stats", err));
        }
    }, []);

    return (
        <div className="sh-container">
            <header className="sh-header">
                <h1>Welcome back, {user.name}</h1>
                <p>Here's what's happening with your school applications today.</p>
            </header>

            <div className="sh-stats-grid">
                <div className="sh-stat-card total">
                    <h3>Total Applications</h3>
                    <p className="sh-stat-value">{stats.total}</p>
                </div>
                <div className="sh-stat-card pending">
                    <h3>Pending Review</h3>
                    <p className="sh-stat-value">{stats.pending}</p>
                </div>
                <div className="sh-stat-card approved">
                    <h3>Approved Schools</h3>
                    <p className="sh-stat-value">{stats.approved}</p>
                </div>
                <div className="sh-stat-card rejected">
                    <h3>Rejected / Need Correction</h3>
                    <p className="sh-stat-value">{stats.rejected}</p>
                </div>
            </div>

            <div className="sh-quick-actions">
                <h2>Quick Actions</h2>
                <div className="sh-actions-grid">
                    <button onClick={() => window.location.href = '/Newschool'}>+ Onboard New School</button>
                    <button onClick={() => window.location.href = '/Renewal'}>Apply for Renewal</button>
                    <button onClick={() => window.location.href = '/PendingSchools'}>View Pending Status</button>
                </div>
            </div>
        </div>
    );
};

export default SalesHome;
