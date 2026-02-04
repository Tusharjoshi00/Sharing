// src/components/SalesExecutive/Newschool.jsx
import React, { useState, useEffect } from "react";
import "./Newschool.css";
import indianStatesDistricts from "/src/data/indianStatesDistricts.js";

const API_BASE = "http://localhost:5000/api";

const Newschool = () => {
  const [currentSchool, setCurrentSchool] = useState(null);
  const [showDigital, setShowDigital] = useState(false);
  const [loading, setLoading] = useState(false);
  const [salesExecutive, setSalesExecutive] = useState({ id: "", name: "" });
  const [salesExecutives, setSalesExecutives] = useState([]);
  const [districts, setDistricts] = useState([]);

  // School Form
  const [form, setForm] = useState({
    schoolName: "", state: "", district: "", address: "", email: "",
    contactNo: "", contactPerson: "", selectBoard: "", grade: "", strength: "", noOfStudents: "",
    tpg: false, talentBox: false, distributor: "Direct Supply",
    consentFile: null, loginFile: null, session: "",
  });

  // DIGITAL CONTENT
  const allClasses = ["NURSERY", "LKG", "UKG", "Class 1", "Class 2", "Class 3", "Class 4", "Class 5", "Class 6", "Class 7", "Class 8"];
  const bookSeries = ["B4 EMAGIX", "Olympiad"];
  const subjects = ["English", "Hindi", "Mathematics", "Science", "EVS"];
  const [selectedClasses, setSelectedClasses] = useState([]);
  const [assignments, setAssignments] = useState([]);

  useEffect(() => {
    const fetchSalesExecutives = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_BASE}/sales-executives`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const data = await res.json();
        setSalesExecutives(data);
      } catch (err) {
        console.error('Failed to fetch sales executives:', err);
      }
    };

    const userData = JSON.parse(localStorage.getItem('currentUser'));
    if (userData) {
      if (userData.role === 'SALES') {
        setSalesExecutive({ id: userData.id, name: userData.name });
      }
    }
    fetchSalesExecutives();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === "checkbox") {
      setForm(prev => ({ ...prev, [name]: checked }));
    } else if (["contactNo", "strength", "noOfStudents"].includes(name)) {
      if (/^\d*$/.test(value) && value.length <= 10) {
        setForm(prev => ({ ...prev, [name]: value }));
      }
    } else {
      setForm(prev => ({ ...prev, [name]: value }));
      if (name === "state") {
        setDistricts(indianStatesDistricts[value] || []);
        setForm(prev => ({ ...prev, district: "" })); // Reset district
      }
    }
  };

  const handleFile = (e, field) => {
    setForm(prev => ({ ...prev, [field]: e.target.files[0] }));
  };

  const handleSchoolSubmit = async (e) => {
    e.preventDefault();
    if (form.contactNo.length !== 10) return alert("Contact number must be 10 digits");
    if (!form.consentFile || !form.loginFile) return alert("Both files are required");

    const formData = new FormData();
    Object.keys(form).forEach(key => formData.append(key, form[key]));
    formData.append("salesExecutive", salesExecutive.name);
    formData.append("salesExecutiveId", salesExecutive.id);
    formData.append("requestType", "New");

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE}/schools/new`, {
        method: "POST",
        body: formData,
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const result = await res.json();
      if (res.ok) {
        setCurrentSchool(result.data);
        setShowDigital(true);
        alert(`School "${result.data.schoolName}" saved! Now assign digital content.`);
        window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
      } else {
        alert(result.message || "Failed to save school");
      }
    } catch (err) {
      alert("Network error");
    } finally {
      setLoading(false);
    }
  };

  // DIGITAL CONTENT LOGIC
  const toggleClass = (cls) => {
    setSelectedClasses(prev => prev.includes(cls) ? prev.filter(c => c !== cls) : [...prev, cls]);
  };

  const updateClasses = () => {
    const newAssignments = selectedClasses.map(cls => ({
      className: cls,
      bookSeries: [{ series: "", subjects: [""] }]
    }));
    setAssignments(prev => [...prev, ...newAssignments]);
    setSelectedClasses([]);
  };

  const addBookSeries = (classIdx) => {
    setAssignments(prev => {
      const updated = [...prev];
      updated[classIdx].bookSeries.push({ series: "", subjects: [""] });
      return updated;
    });
  };

  const addSubject = (classIdx, seriesIdx) => {
    setAssignments(prev => {
      const updated = [...prev];
      updated[classIdx].bookSeries[seriesIdx].subjects.push("");
      return updated;
    });
  };

  const updateSeries = (classIdx, seriesIdx, value) => {
    setAssignments(prev => {
      const updated = [...prev];
      updated[classIdx].bookSeries[seriesIdx].series = value;
      return updated;
    });
  };

  const updateSubject = (classIdx, seriesIdx, subjIdx, value) => {
    setAssignments(prev => {
      const updated = [...prev];
      updated[classIdx].bookSeries[seriesIdx].subjects[subjIdx] = value;
      return updated;
    });
  };

  const removeSubject = (classIdx, seriesIdx, subjIdx) => {
    setAssignments(prev => {
      const updated = [...prev];
      updated[classIdx].bookSeries[seriesIdx].subjects.splice(subjIdx, 1);
      return updated;
    });
  };

  const removeSeries = (classIdx, seriesIdx) => {
    setAssignments(prev => {
      const updated = [...prev];
      updated[classIdx].bookSeries.splice(seriesIdx, 1);
      return updated;
    });
  };

  const removeClass = (classIdx) => {
    setAssignments(prev => prev.filter((_, i) => i !== classIdx));
  };

  const saveDigital = async () => {
    if (assignments.length === 0) return alert("Please add at least one class");

    try {
      const token = localStorage.getItem('token');
      await fetch(`${API_BASE}/digital/assign`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ schoolId: currentSchool._id, assignments })
      });
      alert("Complete! School onboarding finished successfully!");
      window.location.reload();
    } catch (err) {
      alert("Failed to save digital content");
    }
  };

  return (
    <div className="newschool-container">
      <h1 className="page-title">Complete School Onboarding</h1>

      {/* SCHOOL FORM */}
      {!currentSchool && (
        <form onSubmit={handleSchoolSubmit} className="newschool-form">
          <div className="form-row">
            <div className="form-group">
              <label>Sales Executive <span className="required">*</span></label>
              <select
                value={salesExecutive.id}
                onChange={(e) => {
                  const selected = salesExecutives.find(se => se._id === e.target.value);
                  setSalesExecutive({ id: selected._id, name: selected.name });
                }}
                required
              >
                <option value="">Select Sales Executive</option>
                {salesExecutives.map(se => (
                  <option key={se._id} value={se._id}>{se.name}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>School Name <span className="required">*</span></label>
              <input type="text" name="schoolName" value={form.schoolName} onChange={handleChange} required />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>State <span className="required">*</span></label>
              <select name="state" value={form.state} onChange={handleChange} required>
                <option value="">Select State</option>
                {Object.keys(indianStatesDistricts).sort().map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>District <span className="required">*</span></label>
              <select name="district" value={form.district} onChange={handleChange} required disabled={!form.state}>
                <option value="">Select District</option>
                {districts.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group full-width">
              <label>Address <span className="required">*</span></label>
              <input type="text" name="address" value={form.address} onChange={handleChange} required />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Email <span className="required">*</span></label>
              <input type="email" name="email" value={form.email} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Contact No <span className="required">*</span></label>
              <input type="tel" name="contactNo" value={form.contactNo} onChange={handleChange} required />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Contact Person <span className="required">*</span></label>
              <input type="text" name="contactPerson" value={form.contactPerson} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Board <span className="required">*</span></label>
              <select name="selectBoard" value={form.selectBoard} onChange={handleChange} required>
                <option value="">Select Board</option>
                {["CBSE", "ICSE", "State Board", "IB", "Cambridge"].map(b => <option key={b}>{b}</option>)}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Grade <span className="required">*</span></label>
              <input type="text" name="grade" value={form.grade} onChange={handleChange} placeholder="e.g. 1-12" required />
            </div>
            <div className="form-group">
              <label>Strength <span className="required">*</span></label>
              <input type="text" name="strength" value={form.strength} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Academic Session <span className="required">*</span></label>
              <select name="session" value={form.session} onChange={handleChange} required>
                <option value="">Select Session</option>
                <option value="2024-25">2024-25</option>
                <option value="2025-26">2025-26</option>
                <option value="2026-27">2026-27</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Features</label>
              <div className="checkbox-group">
                <label><input type="checkbox" name="tpg" checked={form.tpg} onChange={handleChange} /> TPG</label>
                <label><input type="checkbox" name="talentBox" checked={form.talentBox} onChange={handleChange} /> Talent Box</label>
              </div>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group full-width">
              <label>Distributor <span className="required">*</span></label>
              <div className="radio-group">
                <label><input type="radio" name="distributor" value="Direct Supply" checked={form.distributor === "Direct Supply"} onChange={handleChange} /> Direct Supply</label>
                <label><input type="radio" name="distributor" value="Other Distributor" checked={form.distributor === "Other Distributor"} onChange={handleChange} /> Other Distributor</label>
              </div>
            </div>
          </div>

          <div className="form-row file-row">
            <div className="file-group">
              <label>Consent Form <span className="required">*</span></label>
              <input type="file" onChange={(e) => handleFile(e, "consentFile")} required />
            </div>
            <div className="file-group">
              <label>Login Form <span className="required">*</span></label>
              <input type="file" onChange={(e) => handleFile(e, "loginFile")} required />
            </div>
          </div>

          <div className="submit-wrapper">
            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? "Saving..." : "Save School & Assign Digital Content"}
            </button>
          </div>
        </form>
      )}

      {/* DIGITAL SECTION */}
      {showDigital && currentSchool && (
        <div className="digital-full-section">
          <h2>Assign Digital Content — {currentSchool.schoolName}</h2>
          {/* ... (keep same as original) */}
          <div className="school-classes">
            <h3>Select Classes</h3>
            <div className="classes-grid">
              {allClasses.map(cls => (
                <div key={cls} className={`class-checkbox ${selectedClasses.includes(cls) ? "selected" : ""}`}>
                  <input type="checkbox" checked={selectedClasses.includes(cls)} onChange={() => toggleClass(cls)} />
                  <label>{cls}</label>
                </div>
              ))}
            </div>
            <button className="update-btn" onClick={updateClasses} disabled={selectedClasses.length === 0}>
              Add Selected ({selectedClasses.length})
            </button>
          </div>

          <div className="digital-content">
            {assignments.map((cls, classIdx) => (
              <div key={classIdx} className="class-sectionure-section">
                <h3>{cls.className} <button className="remove-btn" onClick={() => removeClass(classIdx)}>Remove</button></h3>
                {cls.bookSeries.map((series, seriesIdx) => (
                  <div key={seriesIdx} className="bookseries-section">
                    <select value={series.series} onChange={(e) => updateSeries(classIdx, seriesIdx, e.target.value)}>
                      <option value="">Select Series</option>
                      {bookSeries.map(s => <option key={s}>{s}</option>)}
                    </select>
                    <div className="subjects-container">
                      {series.subjects.map((subj, subjIdx) => (
                        <div key={subjIdx} className="dropdown-container">
                          <select value={subj} onChange={(e) => updateSubject(classIdx, seriesIdx, subjIdx, e.target.value)}>
                            <option value="">Select Subject</option>
                            {subjects.map(s => <option key={s}>{s}</option>)}
                          </select>
                        </div>
                      ))}
                      <button className="add-more-btn" onClick={() => addSubject(classIdx, seriesIdx)}>+ Add Subject</button>
                    </div>
                  </div>
                ))}
                <button className="add-more-btn" onClick={() => addBookSeries(classIdx)}>+ Add Book Series</button>
              </div>
            ))}
          </div>

          <div className="submit-section">
            <button className="submit-btn" onClick={saveDigital}>Complete Onboarding</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Newschool;