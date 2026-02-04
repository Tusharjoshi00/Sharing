// src/pages/Reject.jsx
import React, { useState, useEffect } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./Reject.css";

const API_BASE = "http://localhost:5000/api";

const Reject = () => {
  const [schools, setSchools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({});

  const fetchRejectedSchools = () => {
    const userData = JSON.parse(localStorage.getItem('currentUser'));
    if (userData) {
      fetch(`${API_BASE}/schools/list?status=Rejected&salesExecutiveId=${userData.id}`)
        .then(r => r.json())
        .then(res => {
          setSchools(res.data || []);
          setLoading(false);
        })
        .catch(err => {
          console.error("Error fetching rejected schools", err);
          setLoading(false);
        });
    }
  };

  useEffect(() => {
    fetchRejectedSchools();
  }, []);

  const startEdit = (school) => {
    setEditingId(school._id);
    setFormData({
      ...school,
      consentFile: null,
      loginFile: null
    });
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (files) {
      setFormData((prev) => ({
        ...prev,
        [name]: files[0]
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleCheckbox = (e) => {
    const { name, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: checked }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const data = new FormData();
    Object.keys(formData).forEach(key => {
      if (formData[key] !== null) {
        data.append(key, formData[key]);
      }
    });

    try {
      const res = await fetch(`${API_BASE}/schools/resubmit/${editingId}`, {
        method: 'PATCH',
        body: data
      });
      const result = await res.json();
      if (res.ok) {
        toast.success("Re-submitted successfully!");
        setEditingId(null);
        fetchRejectedSchools();
      } else {
        toast.error(result.message || "Failed to re-submit");
      }
    } catch (err) {
      toast.error("Network error");
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setFormData({});
  };

  const renderFeatures = (school) => {
    const feats = [];
    if (school.tpg) feats.push("TPG");
    if (school.talentBox) feats.push("Talent Box");
    if (!feats.length) return <span className="no-features">None</span>;
    return feats.map((f, i) => (
      <span key={i} className={`feature-badge ${f.toLowerCase().replace(" ", "-")}`}>
        {f}
      </span>
    ));
  };

  if (loading) return <div className="reject-page">Loading...</div>;

  return (
    <div className="reject-page">
      <ToastContainer position="top-center" autoClose={2500} />

      <header className="page-header">
        <h1>Rejected Applications</h1>
      </header>

      <div className="table-container">
        <table className="reject-table">
          <thead>
            <tr>
              <th>School Name</th>
              <th>Type</th>
              <th>Contact Person</th>
              <th>Contact</th>
              <th>Board</th>
              <th>Features</th>
              <th>Admin Remark</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {schools.map((school) => (
              <React.Fragment key={school._id}>
                <tr className={editingId === school._id ? "editing" : ""}>
                  <td><strong>{school.schoolName}</strong></td>
                  <td>
                    <span className={`badge ${(school.requestType || 'new').toLowerCase()}`}>
                      {school.requestType || 'New'}
                    </span>
                  </td>
                  <td>{school.contactPerson}</td>
                  <td>{school.contactNo}</td>
                  <td>{school.selectBoard}</td>
                  <td><div className="features-list">{renderFeatures(school)}</div></td>
                  <td className="remark-td">
                    <div className="remark-wrapper">
                      <p className="remark-text" style={{ color: 'red' }}>{school.rejectionReason}</p>
                    </div>
                  </td>
                  <td>
                    {editingId === school._id ? (
                      <span className="editing-indicator">Editing...</span>
                    ) : (
                      <button onClick={() => startEdit(school)} className="btn-edit-small">Edit & Re-submit</button>
                    )}
                  </td>
                </tr>

                {editingId === school._id && (
                  <tr className="expanded-edit-row">
                    <td colSpan="8">
                      <form onSubmit={handleSubmit} className="expanded-form">
                        <div className="form-grid">
                          <div className="form-field">
                            <label>Address</label>
                            <input type="text" name="address" value={formData.address || ""} onChange={handleChange} required />
                          </div>
                          <div className="form-field">
                            <label>Email</label>
                            <input type="email" name="email" value={formData.email || ""} onChange={handleChange} required />
                          </div>
                          <div className="form-field">
                            <label>Contact Person</label>
                            <input type="text" name="contactPerson" value={formData.contactPerson || ""} onChange={handleChange} required />
                          </div>
                        </div>

                        <div className="features-horizontal" style={{ marginTop: '15px' }}>
                          <label className="feature-checkbox">
                            <input type="checkbox" name="tpg" checked={formData.tpg || false} onChange={handleCheckbox} /> TPG
                          </label>
                          <label className="feature-checkbox">
                            <input type="checkbox" name="talentBox" checked={formData.talentBox || false} onChange={handleCheckbox} /> Talent Box
                          </label>
                        </div>

                        <div className="form-grid" style={{ marginTop: '15px' }}>
                          <div className="form-field">
                            <label>New Consent Form (Optional unless required)</label>
                            <input type="file" name="consentFile" onChange={handleChange} />
                          </div>
                          <div className="form-field">
                            <label>New Login Form (Optional unless required)</label>
                            <input type="file" name="loginFile" onChange={handleChange} />
                          </div>
                        </div>

                        <div className="form-actions-expanded">
                          <button type="submit" className="btn-submit-full">Re-submit Application</button>
                          <button type="button" onClick={cancelEdit} className="btn-cancel-full">Cancel</button>
                        </div>
                      </form>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>

      {schools.length === 0 && (
        <div className="empty-state">
          <p>No rejected applications found.</p>
        </div>
      )}
    </div>
  );
};

export default Reject;