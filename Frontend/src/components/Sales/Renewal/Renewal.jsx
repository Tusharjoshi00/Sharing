import React, { useState, useEffect } from "react";
import "./Renewal.css";

const API_BASE = "http://localhost:5000/api";

const Renewal = () => {
    const [schools, setSchools] = useState([]);
    const [salesExecutive, setSalesExecutive] = useState({ id: "", name: "" });
    const [loading, setLoading] = useState(false);

    const [form, setForm] = useState({
        schoolId: "",
        schoolName: "",
        state: "",
        district: "",
        address: "",
        email: "",
        contactNo: "",
        contactPerson: "",
        selectBoard: "",
        grade: "",
        strength: "",
        noOfStudents: "",
        tpg: false,
        talentBox: false,
        distributor: "Direct Supply",
        consentFile: null,
        loginFile: null,
        session: "",
    });

    useEffect(() => {
        const userData = JSON.parse(localStorage.getItem('currentUser'));
        if (userData) {
            setSalesExecutive({ id: userData.id, name: userData.name });
            fetch(`${API_BASE}/schools/list?status=Approved&salesExecutiveId=${userData.id}`)
                .then(r => r.json())
                .then(res => setSchools(res.data || []))
                .catch(err => console.error("Error fetching schools", err));
        }
    }, []);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm(prev => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
    };

    const handleSchoolChange = (e) => {
        const selectedId = e.target.value;
        const school = schools.find(s => s._id === selectedId);
        if (school) {
            setForm({
                ...form,
                schoolId: school._id,
                schoolName: school.schoolName,
                state: school.state,
                district: school.district,
                address: school.address,
                email: school.email,
                contactNo: school.contactNo,
                contactPerson: school.contactPerson,
                selectBoard: school.selectBoard,
                grade: school.grade,
                strength: school.strength,
                noOfStudents: school.noOfStudents || "",
                session: school.session || "",
                tpg: school.tpg,
                talentBox: school.talentBox,
                distributor: school.distributor || "Direct Supply"
            });
        }
    };

    const handleFile = (e, field) => {
        setForm(prev => ({ ...prev, [field]: e.target.files[0] }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.schoolId) return alert("Please select a school");
        if (!form.consentFile || !form.loginFile) return alert("Please upload both files");

        const formData = new FormData();
        Object.keys(form).forEach(key => {
            if (form[key] !== null) formData.append(key, form[key]);
        });
        formData.append("salesExecutive", salesExecutive.name);
        formData.append("salesExecutiveId", salesExecutive.id);

        setLoading(true);
        try {
            const res = await fetch(`${API_BASE}/schools/renew`, { method: "POST", body: formData });
            const result = await res.json();
            if (res.ok) {
                alert("Renewal request submitted successfully!");
                setForm({ ...form, consentFile: null, loginFile: null, schoolId: "" });
            } else {
                alert(result.message || "Failed to submit renewal");
            }
        } catch (err) {
            alert("Network error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="newschool-container">
            <h1 className="page-title">School Renewal Request</h1>

            <form onSubmit={handleSubmit} className="newschool-form">
                <div className="form-row">
                    <div className="form-group">
                        <label>Sales Executive</label>
                        <input type="text" value={salesExecutive.name} readOnly style={{ background: "#f0f0f0" }} />
                    </div>

                    <div className="form-group">
                        <label>Select School <span className="required">*</span></label>
                        <select name="schoolId" value={form.schoolId} onChange={handleSchoolChange} required>
                            <option value="">-- Select Approved School --</option>
                            {schools.map(s => (
                                <option key={s._id} value={s._id}>{s.schoolName} ({s.schoolId})</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label>State</label>
                        <input type="text" value={form.state} readOnly style={{ background: "#f0f0f0" }} />
                    </div>
                    <div className="form-group">
                        <label>District</label>
                        <input type="text" value={form.district} readOnly style={{ background: "#f0f0f0" }} />
                    </div>
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label>Address</label>
                        <input type="text" name="address" value={form.address} onChange={handleChange} required />
                    </div>
                    <div className="form-group">
                        <label>Email</label>
                        <input type="email" name="email" value={form.email} onChange={handleChange} required />
                    </div>
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label>Contact No</label>
                        <input type="tel" name="contactNo" value={form.contactNo} onChange={handleChange} required />
                    </div>
                    <div className="form-group">
                        <label>Contact Person</label>
                        <input type="text" name="contactPerson" value={form.contactPerson} onChange={handleChange} required />
                    </div>
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label>Strength</label>
                        <input type="text" name="strength" value={form.strength} onChange={handleChange} required />
                    </div>
                    <div className="form-group">
                        <label>No. of Students Enrolled</label>
                        <input type="text" name="noOfStudents" value={form.noOfStudents} onChange={handleChange} required />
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
                    <div className="form-group full-width">
                        <label>Features</label>
                        <div className="checkbox-group">
                            <label><input type="checkbox" name="tpg" checked={form.tpg} onChange={handleChange} /> TPG</label>
                            <label><input type="checkbox" name="talentBox" checked={form.talentBox} onChange={handleChange} /> Talent Box</label>
                        </div>
                    </div>
                </div>

                <div className="form-row file-row">
                    <div className="file-group">
                        <label>New Consent Form <span className="required">*</span></label>
                        <input type="file" onChange={(e) => handleFile(e, "consentFile")} required />
                    </div>
                    <div className="file-group">
                        <label>New Login Form <span className="required">*</span></label>
                        <input type="file" onChange={(e) => handleFile(e, "loginFile")} required />
                    </div>
                </div>

                <div className="submit-wrapper">
                    <button type="submit" className="submit-btn" disabled={loading}>
                        {loading ? "Submitting..." : "Submit Renewal Request"}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default Renewal;