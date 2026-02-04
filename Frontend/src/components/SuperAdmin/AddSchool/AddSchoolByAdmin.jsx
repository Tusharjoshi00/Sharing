import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { School, Save, RefreshCw, MapPin, User, Mail, Phone, Calendar, Upload, FileText, ChevronRight, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import './AddSchoolByAdmin.css';

const API_BASE = "http://localhost:5000/api";

const AddSchoolByAdmin = () => {
    const [loading, setLoading] = useState(false);
    const [currentSchool, setCurrentSchool] = useState(null);
    const [showDigital, setShowDigital] = useState(false);

    // School Form State
    const [form, setForm] = useState({
        schoolName: "", state: "", district: "", address: "", email: "",
        contactNo: "", contactPerson: "", selectBoard: "", grade: "",
        strength: "", noOfStudents: "", tpg: false, talentBox: false,
        distributor: "Direct Supply", session: ""
    });

    const [files, setFiles] = useState({
        consentFile: null,
        loginFile: null
    });

    // Digital Content State
    const allClasses = ["NURSERY", "LKG", "UKG", "Class 1", "Class 2", "Class 3", "Class 4", "Class 5", "Class 6", "Class 7", "Class 8"];
    const bookSeries = ["B4 EMAGIX", "Olympiad"];
    const subjects = ["English", "Hindi", "Mathematics", "Science", "EVS"];
    const [selectedClasses, setSelectedClasses] = useState([]);
    const [assignments, setAssignments] = useState([]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleFileChange = (e) => {
        const { name, files } = e.target;
        setFiles(prev => ({
            ...prev,
            [name]: files[0]
        }));
    };

    const handleSchoolSubmit = async (e) => {
        e.preventDefault();

        if (!files.consentFile || !files.loginFile) {
            return toast.error("Please upload both Consent and Login files");
        }

        setLoading(true);
        const formData = new FormData();
        Object.keys(form).forEach(key => formData.append(key, form[key]));
        formData.append('consentFile', files.consentFile);
        formData.append('loginFile', files.loginFile);

        try {
            const res = await fetch(`${API_BASE}/schools/admin-create`, {
                method: 'POST',
                body: formData
            });

            const data = await res.json();
            if (data.success) {
                toast.success("School created and approved! Now assign digital content.");
                setCurrentSchool(data.data);
                setShowDigital(true);
            } else {
                toast.error(data.message || "Failed to create school");
            }
        } catch (err) {
            toast.error("Network error");
        } finally {
            setLoading(false);
        }
    };

    // Digital Content Handlers
    const toggleClass = (cls) => {
        setSelectedClasses(prev =>
            prev.includes(cls) ? prev.filter(c => c !== cls) : [...prev, cls]
        );
    };

    const addSelectedClasses = () => {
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

    const saveDigitalAssignment = async () => {
        if (assignments.length === 0) return toast.warning("Please add at least one class");

        setLoading(true);
        try {
            const res = await fetch(`${API_BASE}/digital/assign`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ schoolId: currentSchool._id, assignments })
            });
            const data = await res.json();
            if (data.success) {
                toast.success("Onboarding Complete! School is fully active.");
                setTimeout(() => window.location.reload(), 2000);
            } else {
                toast.error(data.message || "Failed to save digital content");
            }
        } catch (err) {
            toast.error("Failed to save digital content");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="as-container">
            <div className="as-header">
                <div className="as-title-box">
                    <School className="as-header-icon" />
                    <div>
                        <h1>{showDigital ? "Digital Content Assignment" : "Direct School Onboarding"}</h1>
                        <p>{showDigital ? `Setting up ERP content for ${currentSchool?.schoolName}` : "Create and automatically approve school accounts"}</p>
                    </div>
                </div>
                {showDigital && (
                    <div className="as-step-indicator">
                        <div className="step done"><CheckCircle2 size={16} /> School Info</div>
                        <ChevronRight size={16} />
                        <div className="step active">Digital Content</div>
                    </div>
                )}
            </div>

            {!showDigital ? (
                <form className="as-form-card" onSubmit={handleSchoolSubmit}>
                    <div className="as-form-section">
                        <h2 className="section-title"><User size={18} /> Basic Information</h2>
                        <div className="as-grid">
                            <div className="as-group">
                                <label>School Name <span className="req">*</span></label>
                                <input type="text" name="schoolName" value={form.schoolName} onChange={handleChange} placeholder="Enter school name" required />
                            </div>
                            <div className="as-group">
                                <label>Academic Session <span className="req">*</span></label>
                                <select name="session" value={form.session} onChange={handleChange} required>
                                    <option value="">Select Session</option>
                                    <option value="2024-25">2024-25</option>
                                    <option value="2025-26">2025-26</option>
                                    <option value="2026-27">2026-27</option>
                                </select>
                            </div>
                            <div className="as-group">
                                <label>Board <span className="req">*</span></label>
                                <select name="selectBoard" value={form.selectBoard} onChange={handleChange} required>
                                    <option value="">Select Board</option>
                                    <option value="CBSE">CBSE</option>
                                    <option value="ICSE">ICSE</option>
                                    <option value="State Board">State Board</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                            <div className="as-group">
                                <label>Grade/Classes <span className="req">*</span></label>
                                <input type="text" name="grade" value={form.grade} onChange={handleChange} placeholder="e.g. Nursery to 12th" required />
                            </div>
                            <div className="as-group">
                                <label>School Strength <span className="req">*</span></label>
                                <input type="number" name="strength" value={form.strength} onChange={handleChange} placeholder="Approx. no. of students" required />
                            </div>
                        </div>
                    </div>

                    <div className="as-form-section">
                        <h2 className="section-title"><MapPin size={18} /> Location & Address</h2>
                        <div className="as-grid">
                            <div className="as-group">
                                <label>State <span className="req">*</span></label>
                                <input type="text" name="state" value={form.state} onChange={handleChange} placeholder="Enter state" required />
                            </div>
                            <div className="as-group">
                                <label>District <span className="req">*</span></label>
                                <input type="text" name="district" value={form.district} onChange={handleChange} placeholder="Enter district" required />
                            </div>
                            <div className="as-group full">
                                <label>Full Address <span className="req">*</span></label>
                                <textarea name="address" value={form.address} onChange={handleChange} placeholder="Enter detailed address" required></textarea>
                            </div>
                        </div>
                    </div>

                    <div className="as-form-section">
                        <h2 className="section-title"><Mail size={18} /> Contact Details</h2>
                        <div className="as-grid">
                            <div className="as-group">
                                <label>Email ID <span className="req">*</span></label>
                                <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="Official school email" required />
                            </div>
                            <div className="as-group">
                                <label>Contact No <span className="req">*</span></label>
                                <input type="tel" name="contactNo" value={form.contactNo} onChange={handleChange} placeholder="Principal/Owner contact" required />
                            </div>
                            <div className="as-group">
                                <label>Contact Person <span className="req">*</span></label>
                                <input type="text" name="contactPerson" value={form.contactPerson} onChange={handleChange} placeholder="Name of contact person" required />
                            </div>
                        </div>
                    </div>

                    <div className="as-form-section">
                        <h2 className="section-title"><Upload size={18} /> Mandatory Documents</h2>
                        <div className="as-grid">
                            <div className="as-group">
                                <label>School Consent Form (PDF/Image) <span className="req">*</span></label>
                                <div className="as-file-wrapper">
                                    <input type="file" name="consentFile" onChange={handleFileChange} accept=".pdf,.jpg,.jpeg,.png" required />
                                </div>
                            </div>
                            <div className="as-group">
                                <label>School Login Detail File (Excel/CSV) <span className="req">*</span></label>
                                <div className="as-file-wrapper">
                                    <input type="file" name="loginFile" onChange={handleFileChange} accept=".xls,.xlsx,.csv" required />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="as-form-section">
                        <h2 className="section-title"><RefreshCw size={18} /> ERP Features</h2>
                        <div className="as-checkbox-grid">
                            <label className="as-checkbox-label">
                                <input type="checkbox" name="tpg" checked={form.tpg} onChange={handleChange} />
                                <span>TPG Required</span>
                            </label>
                            <label className="as-checkbox-label">
                                <input type="checkbox" name="talentBox" checked={form.talentBox} onChange={handleChange} />
                                <span>Talent Box Required</span>
                            </label>
                        </div>
                    </div>

                    <div className="as-actions">
                        <button type="submit" className="as-submit-btn" disabled={loading}>
                            {loading ? <RefreshCw className="spin" /> : <Save />}
                            {loading ? "Processing..." : "Create School & Continue"}
                        </button>
                    </div>
                </form>
            ) : (
                <div className="as-digital-container">
                    <div className="as-digital-sidebar">
                        <h3>Select Classes</h3>
                        <div className="as-classes-grid">
                            {allClasses.map(cls => (
                                <button
                                    key={cls}
                                    className={`as-class-pill ${selectedClasses.includes(cls) ? "active" : ""}`}
                                    onClick={() => toggleClass(cls)}
                                >
                                    {cls}
                                </button>
                            ))}
                        </div>
                        <button className="as-add-classes-btn" onClick={addSelectedClasses} disabled={selectedClasses.length === 0}>
                            <Plus size={16} /> Add Selected ({selectedClasses.length})
                        </button>
                    </div>

                    <div className="as-digital-main">
                        {assignments.length === 0 ? (
                            <div className="as-empty-state">
                                <FileText size={48} />
                                <p>No classes added yet. Select classes from the sidebar to assign digital content.</p>
                            </div>
                        ) : (
                            <div className="as-assignments-list">
                                {assignments.map((cls, classIdx) => (
                                    <div key={classIdx} className="as-class-card">
                                        <div className="as-class-header">
                                            <h3>{cls.className}</h3>
                                            <button className="as-remove-class" onClick={() => removeClass(classIdx)}><Trash2 size={16} /></button>
                                        </div>

                                        {cls.bookSeries.map((series, seriesIdx) => (
                                            <div key={seriesIdx} className="as-series-box">
                                                <div className="as-series-header">
                                                    <select value={series.series} onChange={(e) => updateSeries(classIdx, seriesIdx, e.target.value)}>
                                                        <option value="">Select Book Series</option>
                                                        {bookSeries.map(s => <option key={s} value={s}>{s}</option>)}
                                                    </select>
                                                    {cls.bookSeries.length > 1 && (
                                                        <button className="as-icon-btn red" onClick={() => removeSeries(classIdx, seriesIdx)}><Trash2 size={14} /></button>
                                                    )}
                                                </div>

                                                <div className="as-subjects-grid">
                                                    {series.subjects.map((subj, subjIdx) => (
                                                        <div key={subjIdx} className="as-subject-item">
                                                            <select value={subj} onChange={(e) => updateSubject(classIdx, seriesIdx, subjIdx, e.target.value)}>
                                                                <option value="">Select Subject</option>
                                                                {subjects.map(s => <option key={s} value={s}>{s}</option>)}
                                                            </select>
                                                            {series.subjects.length > 1 && (
                                                                <button className="as-icon-btn" onClick={() => removeSubject(classIdx, seriesIdx, subjIdx)}><Trash2 size={14} /></button>
                                                            )}
                                                        </div>
                                                    ))}
                                                    <button className="as-add-inline" onClick={() => addSubject(classIdx, seriesIdx)}>+ Add Subject</button>
                                                </div>
                                            </div>
                                        ))}
                                        <button className="as-add-inline series" onClick={() => addBookSeries(classIdx)}>+ Add Book Series</button>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="as-digital-footer">
                            <button className="as-submit-btn" onClick={saveDigitalAssignment} disabled={loading || assignments.length === 0}>
                                {loading ? <RefreshCw className="spin" /> : <Save />}
                                {loading ? "Saving..." : "Finalize Onboarding"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AddSchoolByAdmin;
