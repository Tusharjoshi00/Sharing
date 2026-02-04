import React, { useEffect, useState, useMemo } from 'react';
import './ApproveRequest1.css';

const API_BASE = "http://localhost:5000/api";

const ApproveRequest1 = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    schoolName: '',
    state: '',
    district: '',
    schoolId: ''
  });

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('currentUser'));
    if (userData) {
      fetch(`${API_BASE}/schools/list?status=Approved&salesExecutiveId=${userData.id}`)
        .then(r => r.json())
        .then(res => {
          setRequests(res.data || []);
          setLoading(false);
        })
        .catch(err => {
          console.error("Error fetching approved schools", err);
          setLoading(false);
        });
    }
  }, []);

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const filteredRequests = useMemo(() => {
    return requests.filter(req => {
      return (
        (filters.schoolName === '' || req.schoolName.toLowerCase().includes(filters.schoolName.toLowerCase())) &&
        (filters.state === '' || req.state.toLowerCase().includes(filters.state.toLowerCase())) &&
        (filters.district === '' || (req.district && req.district.toLowerCase().includes(filters.district.toLowerCase()))) &&
        (filters.schoolId === '' || (req.schoolId && req.schoolId.toLowerCase().includes(filters.schoolId.toLowerCase())))
      );
    });
  }, [requests, filters]);

  if (loading) return <div className="apr-container">Loading...</div>;

  return (
    <div className="apr-container">
      <header className="apr-header">
        <h1 className="apr-title">Approved Schools</h1>
      </header>

      <div className="apr-filter-panel">
        <div className="apr-filter-group">
          <label>School Name</label>
          <input
            type="text"
            placeholder="Search school..."
            value={filters.schoolName}
            onChange={(e) => handleFilterChange('schoolName', e.target.value)}
          />
        </div>

        <div className="apr-filter-group">
          <label>State</label>
          <input
            type="text"
            placeholder="Search state..."
            value={filters.state}
            onChange={(e) => handleFilterChange('state', e.target.value)}
          />
        </div>

        <div className="apr-filter-group">
          <label>School ID</label>
          <input
            type="text"
            placeholder="Search ID..."
            value={filters.schoolId}
            onChange={(e) => handleFilterChange('schoolId', e.target.value)}
          />
        </div>

        <button
          className="apr-clear-btn"
          onClick={() => setFilters({ schoolName: '', state: '', district: '', schoolId: '' })}
        >
          Clear All
        </button>
      </div>

      <div className="apr-results-info">
        Showing <strong>{filteredRequests.length}</strong> of <strong>{requests.length}</strong> schools
      </div>

      <div className="apr-card-wrapper">
        {filteredRequests.length === 0 ? (
          <div className="apr-no-data">No approved schools found.</div>
        ) : (
          filteredRequests.map((req, idx) => (
            <div key={req._id} className="apr-card">
              <div className="apr-card-header">
                <span className="apr-sno">{idx + 1}</span>
                <span className={`apr-badge approved`}>{req.requestType || 'New'}</span>
              </div>

              <div className="apr-grid">
                <div className="apr-field">
                  <label>State / District</label>
                  <p>{req.state} / {req.district}</p>
                </div>
                <div className="apr-field">
                  <label>School</label>
                  <p>{req.schoolName} ({req.schoolId})</p>
                </div>
                <div className="apr-field">
                  <label>Contact</label>
                  <p>{req.contactPerson}<br />{req.contactNo}</p>
                </div>

                <div className="apr-field">
                  <label>Email</label>
                  <p>{req.email}</p>
                </div>

                <div className="apr-field">
                  <label>Address</label>
                  <p className="apr-address">{req.address}</p>
                </div>

                <div className="apr-field">
                  <label>Board</label>
                  <p>{req.selectBoard}</p>
                </div>

                <div className="apr-field">
                  <label>Approved Date</label>
                  <p>{req.actionDate ? new Date(req.actionDate).toLocaleDateString() : 'N/A'}</p>
                </div>

                <div className="apr-field">
                  <label>Grade</label>
                  <p>{req.grade}</p>
                </div>

                <div className="apr-field apr-highlight">
                  <label>User ID</label>
                  <p className="apr-uid">{req.username}</p>
                </div>
                <div className="apr-field apr-highlight">
                  <label>Password</label>
                  <p className="apr-pwd">********</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ApproveRequest1;