import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, School as SchoolIcon, ArrowRight, ArrowLeft } from 'lucide-react';
import './SchoolSelection.css';

const API_BASE = "http://localhost:5000/api/schools";

const SchoolSelection = () => {
    const [schools, setSchools] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        // Check if user is MASTER
        const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
        if (user.role !== 'MASTER') {
            navigate('/login');
            return;
        }
        fetchSchools();
    }, [navigate]);

    const fetchSchools = async () => {
        try {
            setLoading(true);
            const res = await fetch(`${API_BASE}/all`);
            const data = await res.json();
            if (data.success) {
                // Filter only approved schools for management
                setSchools(data.data.filter(s => s.status === 'Approved'));
            }
        } catch (err) {
            console.error("Failed to fetch schools", err);
        } finally {
            setLoading(false);
        }
    };

    const handleSelect = (school) => {
        localStorage.setItem('schoolId', school._id);
        localStorage.setItem('schoolName', school.schoolName);
        localStorage.setItem('masterLogin', 'true'); // Flag to show they are in as Master
        navigate('/schoolHome');
    };

    const filtered = schools.filter(s =>
        s.schoolName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.schoolId?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="ss-page">
            <div className="ss-overlay"></div>
            <div className="ss-container">
                <header className="ss-header">
                    <div className="ss-back" onClick={() => navigate('/login')}>
                        <ArrowLeft size={20} />
                        <span>Logout</span>
                    </div>
                    <div className="ss-title-area">
                        <h1>Master Gateway</h1>
                        <p>Select a school to enter management console</p>
                    </div>
                </header>

                <div className="ss-search-card">
                    <Search className="ss-search-icon" size={20} />
                    <input
                        type="text"
                        placeholder="Search by school name or school ID..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="ss-table-card">
                    <div className="ss-table-wrapper">
                        <table className="ss-table">
                            <thead>
                                <tr>
                                    <th>School Name</th>
                                    <th>School ID</th>
                                    <th>Email</th>
                                    <th>Session</th>
                                    <th>Status</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    Array(5).fill(0).map((_, i) => (
                                        <tr key={i} className="ss-skeleton-row">
                                            <td colSpan="6"></td>
                                        </tr>
                                    ))
                                ) : filtered.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="ss-no-results">
                                            No schools found matching your search
                                        </td>
                                    </tr>
                                ) : filtered.map(s => (
                                    <tr key={s._id} className="ss-table-row">
                                        <td className="ss-school-name">
                                            <div className="ss-name-with-icon">
                                                <SchoolIcon size={18} className="ss-icon" />
                                                <span>{s.schoolName}</span>
                                            </div>
                                        </td>
                                        <td><span className="ss-code-badge">{s.schoolId || 'N/A'}</span></td>
                                        <td>{s.email}</td>
                                        <td><strong>{s.session || 'N/A'}</strong></td>
                                        <td>
                                            <span className={`ss-status-pill ${s.erpStatus === 'Inactive' ? 'inactive' : 'active'}`}>
                                                {s.erpStatus || 'Active'}
                                            </span>
                                        </td>
                                        <td>
                                            <button className="ss-enter-btn" onClick={() => handleSelect(s)}>
                                                Enter <ArrowRight size={14} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SchoolSelection;
