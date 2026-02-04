import React, { useEffect, useState } from 'react';
import '../ApproveRequest1/ApproveRequest1.css'; // Reuse status styles

const API_BASE = "http://localhost:5000/api";

const PendingSchools = () => {
    const [schools, setSchools] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const userData = JSON.parse(localStorage.getItem('currentUser'));
        if (userData) {
            fetch(`${API_BASE}/schools/list?status=Pending&salesExecutiveId=${userData.id}`)
                .then(r => r.json())
                .then(res => {
                    setSchools(res.data || []);
                    setLoading(false);
                })
                .catch(err => {
                    console.error("Error fetching pending schools", err);
                    setLoading(false);
                });
        }
    }, []);

    if (loading) return <div className="apr-container">Loading...</div>;

    return (
        <div className="apr-container">
            <header className="apr-header">
                <h1 className="apr-title">Pending Applications</h1>
            </header>

            <div className="apr-results-info">
                You have <strong>{schools.length}</strong> applications awaiting approval.
            </div>

            <div className="apr-card-wrapper">
                {schools.length === 0 ? (
                    <div className="apr-no-data">No pending applications.</div>
                ) : (
                    schools.map((req, idx) => (
                        <div key={req._id} className="apr-card">
                            <div className="apr-card-header">
                                <span className="apr-sno">{idx + 1}</span>
                                <span className={`apr-badge pending`}>{req.requestType || 'New'}</span>
                            </div>

                            <div className="apr-grid">
                                <div className="apr-field">
                                    <label>School Name</label>
                                    <p>{req.schoolName}</p>
                                </div>
                                <div className="apr-field">
                                    <label>State / District</label>
                                    <p>{req.state} / {req.district}</p>
                                </div>
                                <div className="apr-field">
                                    <label>Contact Person</label>
                                    <p>{req.contactPerson}</p>
                                </div>
                                <div className="apr-field">
                                    <label>Email</label>
                                    <p>{req.email}</p>
                                </div>
                                <div className="apr-field">
                                    <label>Submitted On</label>
                                    <p>{new Date(req.createdAt).toLocaleDateString()}</p>
                                </div>
                                <div className="apr-field">
                                    <label>Status</label>
                                    <p style={{ color: '#f59e0b', fontWeight: '600' }}>Awaiting Review</p>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default PendingSchools;
