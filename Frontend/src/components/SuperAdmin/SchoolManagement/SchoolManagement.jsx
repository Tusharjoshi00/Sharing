import React, { useState, useEffect } from 'react';
import './SchoolManagement.css';
import { Search, Edit2, CheckCircle, XCircle, Calendar, RefreshCw, Eye, Mail, Phone, MapPin, Building, GraduationCap, Users } from 'lucide-react';

const API_BASE = "http://localhost:5000/api/schools";

const SchoolManagement = () => {
    const [schools, setSchools] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [editingSchool, setEditingSchool] = useState(null);
    const [viewingSchool, setViewingSchool] = useState(null);
    const [editData, setEditData] = useState({});
    const [sendingEmail, setSendingEmail] = useState(false);

    const fetchSchools = async () => {
        try {
            setLoading(true);
            const res = await fetch(`${API_BASE}/all`);
            const data = await res.json();
            if (data.success) {
                setSchools(data.data);
            }
        } catch (err) {
            console.error("Failed to fetch schools", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSchools();
    }, []);

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch(`${API_BASE}/update-admin/${editingSchool._id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(editData)
            });
            const data = await res.json();
            if (data.success) {
                setSchools(prev => prev.map(s => s._id === editingSchool._id ? data.data : s));
                setEditingSchool(null);
                alert("School updated successfully!");
            }
        } catch (err) {
            alert("Update failed");
        }
    };

    const handleEditChange = (e) => {
        const { name, value, type, checked } = e.target;
        setEditData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSendCredentials = async (schoolId) => {
        try {
            setSendingEmail(true);
            const res = await fetch(`${API_BASE}/send-credentials/${schoolId}`, {
                method: 'POST'
            });
            const data = await res.json();
            if (data.success) {
                alert("Credentials sent successfully via email!");
                fetchSchools();
            } else {
                alert(data.message || "Failed to send email");
            }
        } catch (err) {
            alert("An error occurred while sending email");
        } finally {
            setSendingEmail(false);
        }
    };

    const filtered = schools.filter(s =>
        s.schoolName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.schoolId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="sm-container">
            <div className="sm-header">
                <h1><Calendar className="title-icon" /> School ERP Management</h1>
                <div className="sm-search">
                    <Search size={18} className="search-icon" />
                    <input
                        type="text"
                        placeholder="Search by school name, email or school ID..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="sm-table-wrapper">
                <table className="sm-table">
                    <thead>
                        <tr>
                            <th>School Name</th>
                            <th>School ID</th>
                            <th>Email</th>
                            <th>Current Session</th>
                            <th>End Date</th>
                            <th>ERP Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan="7" className="loading-cell">Loading schools...</td></tr>
                        ) : filtered.length === 0 ? (
                            <tr><td colSpan="7" className="no-data">No schools found</td></tr>
                        ) : filtered.map(s => (
                            <tr key={s._id}>
                                <td className="school-name-cell">{s.schoolName}</td>
                                <td><span className="code-badge">{s.schoolId || 'N/A'}</span></td>
                                <td>{s.email}</td>
                                <td><strong>{s.session || 'N/A'}</strong></td>
                                <td>{s.sessionEndDate ? new Date(s.sessionEndDate).toLocaleDateString() : 'N/A'}</td>
                                <td>
                                    <span className={`status-badge ${s.erpStatus === 'Active' ? 'active' : 'inactive'}`}>
                                        {s.erpStatus === 'Active' ? <CheckCircle size={14} /> : <XCircle size={14} />}
                                        {s.erpStatus}
                                    </span>
                                </td>
                                <td>
                                    <div className="action-buttons">
                                        <button className="view-btn" onClick={() => setViewingSchool(s)}>
                                            <Eye size={16} /> View
                                        </button>
                                        <button className="edit-btn" onClick={() => {
                                            setEditingSchool(s);
                                            setEditData(s);
                                        }}>
                                            <Edit2 size={16} /> Edit
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {editingSchool && (
                <div className="sm-modal-overlay">
                    <div className="sm-edit-modal">
                        <div className="modal-header">
                            <h2><Edit2 size={20} /> Edit School Information</h2>
                            <button className="close-x" onClick={() => setEditingSchool(null)}><XCircle size={20} /></button>
                        </div>
                        <form onSubmit={handleUpdate}>
                            <div className="modal-body">
                                <div className="edit-grid">
                                    <div className="form-group">
                                        <label>School Name</label>
                                        <input type="text" name="schoolName" value={editData.schoolName || ""} onChange={handleEditChange} required />
                                    </div>
                                    <div className="form-group">
                                        <label>Email</label>
                                        <input type="email" name="email" value={editData.email || ""} onChange={handleEditChange} required />
                                    </div>
                                    <div className="form-group">
                                        <label>Contact Number</label>
                                        <input type="text" name="contactNo" value={editData.contactNo || ""} onChange={handleEditChange} required />
                                    </div>
                                    <div className="form-group">
                                        <label>Contact Person</label>
                                        <input type="text" name="contactPerson" value={editData.contactPerson || ""} onChange={handleEditChange} />
                                    </div>
                                    <div className="form-group full-width">
                                        <label>Address</label>
                                        <input type="text" name="address" value={editData.address || ""} onChange={handleEditChange} />
                                    </div>
                                    <div className="form-group">
                                        <label>District</label>
                                        <input type="text" name="district" value={editData.district || ""} onChange={handleEditChange} />
                                    </div>
                                    <div className="form-group">
                                        <label>State</label>
                                        <input type="text" name="state" value={editData.state || ""} onChange={handleEditChange} />
                                    </div>
                                    <div className="form-group">
                                        <label>Board</label>
                                        <select name="selectBoard" value={editData.selectBoard || ""} onChange={handleEditChange}>
                                            <option value="CBSE">CBSE</option>
                                            <option value="ICSE">ICSE</option>
                                            <option value="State Board">State Board</option>
                                            <option value="Other">Other</option>
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label>Grade</label>
                                        <input type="text" name="grade" value={editData.grade || ""} onChange={handleEditChange} />
                                    </div>
                                    <div className="form-group">
                                        <label>Strength</label>
                                        <input type="text" name="strength" value={editData.strength || ""} onChange={handleEditChange} />
                                    </div>
                                    <div className="form-group">
                                        <label>Academic Session</label>
                                        <select name="session" value={editData.session || ""} onChange={handleEditChange} required>
                                            <option value="2024-25">2024-25</option>
                                            <option value="2025-26">2025-26</option>
                                            <option value="2026-27">2026-27</option>
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label>ERP Status</label>
                                        <select name="erpStatus" value={editData.erpStatus || "Active"} onChange={handleEditChange} required>
                                            <option value="Active">Active</option>
                                            <option value="Inactive">Inactive</option>
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label>Distributor</label>
                                        <select name="distributor" value={editData.distributor || ""} onChange={handleEditChange}>
                                            <option value="Direct Supply">Direct Supply</option>
                                            <option value="Other Distributor">Other Distributor</option>
                                        </select>
                                    </div>
                                    <div className="form-group checkbox-group">
                                        <label className="checkbox-label">
                                            <input type="checkbox" name="tpg" checked={editData.tpg || false} onChange={handleEditChange} />
                                            TPG Product
                                        </label>
                                        <label className="checkbox-label">
                                            <input type="checkbox" name="talentBox" checked={editData.talentBox || false} onChange={handleEditChange} />
                                            TalentBox
                                        </label>
                                    </div>
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="submit" className="save-btn">Save All Changes</button>
                                <button type="button" className="cancel-btn" onClick={() => setEditingSchool(null)}>Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {viewingSchool && (
                <div className="sm-modal-overlay">
                    <div className="sm-view-modal">
                        <div className="modal-header">
                            <h2><Building size={20} /> School Details</h2>
                            <button className="close-x" onClick={() => setViewingSchool(null)}><XCircle size={20} /></button>
                        </div>

                        <div className="modal-body">
                            <div className="detail-section">
                                <h3>Basic Information</h3>
                                <div className="detail-grid">
                                    <div className="detail-item"><label><Building size={14} /> School Name</label> <span>{viewingSchool.schoolName}</span></div>
                                    <div className="detail-item"><label>School ID</label> <span className="code-badge">{viewingSchool.schoolId}</span></div>
                                    <div className="detail-item"><label><Mail size={14} /> Email</label> <span>{viewingSchool.email}</span></div>
                                    <div className="detail-item"><label><Phone size={14} /> Contact</label> <span>{viewingSchool.contactNo} ({viewingSchool.contactPerson})</span></div>
                                    <div className="detail-item"><label><MapPin size={14} /> Address</label> <span>{viewingSchool.address}, {viewingSchool.district}, {viewingSchool.state}</span></div>
                                </div>
                            </div>

                            <div className="detail-section">
                                <h3>Academic & Product Details</h3>
                                <div className="detail-grid">
                                    <div className="detail-item"><label><GraduationCap size={14} /> Board</label> <span>{viewingSchool.selectBoard}</span></div>
                                    <div className="detail-item"><label>Grade / Strength</label> <span>{viewingSchool.grade} / {viewingSchool.strength} Students</span></div>
                                    <div className="detail-item"><label>Distributor</label> <span>{viewingSchool.distributor}</span></div>
                                    <div className="detail-item"><label>Sales Executive</label> <span>{viewingSchool.salesExecutive}</span></div>
                                    <div className="detail-item">
                                        <label>Products</label>
                                        <div className="tags">
                                            {viewingSchool.tpg && <span className="tag blue">TPG</span>}
                                            {viewingSchool.talentBox && <span className="tag purple">TalentBox</span>}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="detail-section highlight">
                                <h3>Login Credentials</h3>
                                <div className="creds-banner">
                                    <div className="cred-item">
                                        <label>Username</label>
                                        <p>{viewingSchool.username || 'Not Generated'}</p>
                                    </div>
                                    <div className="cred-item">
                                        <label>Password</label>
                                        <p className="pass-text">{viewingSchool.visiblePassword || 'Not Generated'}</p>
                                    </div>
                                    <button
                                        className="send-creds-btn"
                                        onClick={() => handleSendCredentials(viewingSchool._id)}
                                        disabled={sendingEmail}
                                    >
                                        {sendingEmail ? <RefreshCw className="spin" size={16} /> : <Mail size={16} />}
                                        {sendingEmail ? "Sending..." : "Send Credentials to Email"}
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="modal-footer">
                            <button className="close-btn" onClick={() => setViewingSchool(null)}>Close</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SchoolManagement;
