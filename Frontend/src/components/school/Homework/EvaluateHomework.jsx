import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import {
    Search,
    Filter,
    MoreVertical,
    FileText,
    Download,
    X,
    CheckCircle,
    Clock,
    User,
    ChevronDown,
    Save,
    Calendar,
    ArrowLeft
} from 'lucide-react';
import './EvaluateHomework.css';

const EvaluateHomework = () => {
    const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

    // Modes: 'filter' (initial) -> 'dashboard' (list/evaluation)
    const [mode, setMode] = useState('filter');

    // Filter Logic
    const [selectedClass, setSelectedClass] = useState('');
    const [selectedSection, setSelectedSection] = useState('');
    const [selectedSubject, setSelectedSubject] = useState('');
    const [selectedHomeworkId, setSelectedHomeworkId] = useState('');
    const [homeworkList, setHomeworkList] = useState([]);

    // Dashboard Data
    const [reportData, setReportData] = useState(null); // { homework, studentStatusList }
    const [loading, setLoading] = useState(false);

    // Dashboard Filters
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('All'); // All, Submitted, Pending, Late, Graded

    // Side Panel State
    const [activeStudent, setActiveStudent] = useState(null); // The student being evaluated
    const [evalForm, setEvalForm] = useState({ marks: '', grade: '', feedback: '' });


    /* ================= DATA FETCHING ================= */

    useEffect(() => {
        if (selectedClass && selectedSection && selectedSubject) {
            fetchHomeworksForDropdown();
        } else {
            setHomeworkList([]);
        }
    }, [selectedClass, selectedSection, selectedSubject]);

    const fetchHomeworksForDropdown = async () => {
        try {
            setLoading(true);
            const res = await axios.get(`${baseURL}/api/homework/student`, {
                params: {
                    class: selectedClass,
                    section: selectedSection,
                    schoolId: "60d5f3f77a5e4b3e8c8e8b3a"
                }
            });
            const allHw = Array.isArray(res.data) ? res.data : [];
            setHomeworkList(allHw.filter(h => h.subject.toLowerCase() === selectedSubject.toLowerCase()));
        } catch (error) {
            console.error("Error fetching homeworks:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleLoadDashboard = async () => {
        if (!selectedHomeworkId) {
            toast.error("Please select an assignment.");
            return;
        }
        try {
            setLoading(true);
            const res = await axios.get(`${baseURL}/api/homework/details/${selectedHomeworkId}`);
            setReportData(res.data);
            setMode('dashboard');
        } catch (error) {
            console.error("Error fetching report:", error);
            toast.error("Failed to load dashboard.");
        } finally {
            setLoading(false);
        }
    };

    /* ================= EVALUATION LOGIC ================= */

    const openEvaluationPanel = (studentItem) => {
        setActiveStudent(studentItem);
        if (studentItem.submission) {
            setEvalForm({
                marks: studentItem.submission.marks || '',
                grade: studentItem.submission.grade || '',
                feedback: studentItem.submission.feedback || '' // Teacher feedback
            });
        } else {
            setEvalForm({ marks: '', grade: '', feedback: '' });
        }
    };

    const closeEvaluationPanel = () => {
        setActiveStudent(null);
    };

    const handleSaveEvaluation = async () => {
        if (!activeStudent?.submission) {
            toast.error("Cannot evaluate a pending submission (Student hasn't submitted yet).");
            return;
        }

        try {
            await axios.put(`${baseURL}/api/homework/grade/${activeStudent.submission._id}`, {
                status: 'Graded',
                grade: evalForm.grade,
                marks: evalForm.marks,
                feedback: evalForm.feedback
            });

            toast.success("Evaluation saved!");

            // Update local state to reflect changes immediately
            setReportData(prev => {
                const newList = prev.studentStatusList.map(item => {
                    if (item.studentId === activeStudent.studentId) {
                        return {
                            ...item,
                            status: 'Graded',
                            submission: {
                                ...item.submission,
                                status: 'Graded',
                                grade: evalForm.grade,
                                marks: evalForm.marks,
                                feedback: evalForm.feedback
                            }
                        };
                    }
                    return item;
                });
                return { ...prev, studentStatusList: newList };
            });

            closeEvaluationPanel();
        } catch (error) {
            console.error("Evaluation error:", error);
            toast.error("Failed to save evaluation.");
        }
    };

    /* ================= COMPUTED STATS & LIST ================= */

    const stats = useMemo(() => {
        if (!reportData) return { total: 0, submitted: 0, pending: 0, late: 0, evaluated: 0 };
        const list = reportData.studentStatusList;
        return {
            total: list.length,
            submitted: list.filter(i => i.status === 'Submitted' || i.status === 'Graded').length,
            pending: list.filter(i => i.status === 'Pending').length,
            late: list.filter(i => i.status === 'Late').length,
            evaluated: list.filter(i => i.status === 'Graded').length
        };
    }, [reportData]);

    const filteredStudents = useMemo(() => {
        if (!reportData) return [];
        let list = reportData.studentStatusList;

        // Status Filter
        if (statusFilter !== 'All') {
            if (statusFilter === 'Not Submitted') {
                list = list.filter(i => i.status === 'Pending');
            } else {
                list = list.filter(i => i.status === statusFilter);
            }
        }

        // Search Filter
        if (searchQuery) {
            const q = searchQuery.toLowerCase();
            list = list.filter(i =>
                i.studentName.toLowerCase().includes(q) ||
                i.studentId.includes(q)
            );
        }

        return list;
    }, [reportData, statusFilter, searchQuery]);


    /* ================= RENDER HELPERS ================= */

    const renderBadge = (status) => {
        let styleClass = 'badge-pending';
        if (status === 'Submitted') styleClass = 'badge-submitted';
        if (status === 'Graded') styleClass = 'badge-graded';
        if (status === 'Late') styleClass = 'badge-late';
        return <span className={`status-badge ${styleClass}`}>{status}</span>;
    };

    /* ================= RENDERS ================= */

    if (mode === 'filter') {
        return (
            <div className="erp-evaluate-container center-view">
                <div className="erp-card filter-card-large">
                    <div className="erp-card-header">
                        <h2>Evaluate Homework</h2>
                        <p>Select criteria to start evaluation</p>
                    </div>
                    <div className="erp-card-body">
                        <div className="erp-form-grid">
                            <div className="erp-form-group">
                                <label>Class</label>
                                <select className="erp-input" value={selectedClass} onChange={e => setSelectedClass(e.target.value)}>
                                    <option value="">Select Class</option>
                                    {[...Array(12)].map((_, i) => <option key={i} value={String(i + 1)}>{i + 1}</option>)}
                                </select>
                            </div>
                            <div className="erp-form-group">
                                <label>Section</label>
                                <select className="erp-input" value={selectedSection} onChange={e => setSelectedSection(e.target.value)}>
                                    <option value="">Select Section</option>
                                    {['A', 'B', 'C', 'D'].map(s => <option key={s} value={s}>{s}</option>)}
                                </select>
                            </div>
                            <div className="erp-form-group">
                                <label>Subject</label>
                                <select className="erp-input" value={selectedSubject} onChange={e => setSelectedSubject(e.target.value)}>
                                    <option value="">Select Subject</option>
                                    {['Maths', 'English', 'Science', 'Hindi', 'Social Science'].map(s => <option key={s} value={s}>{s}</option>)}
                                </select>
                            </div>
                            <div className="erp-form-group">
                                <label>Assignment</label>
                                <select className="erp-input" value={selectedHomeworkId} onChange={e => setSelectedHomeworkId(e.target.value)}>
                                    <option value="">Select Assignment</option>
                                    {homeworkList.map(hw => (
                                        <option key={hw._id} value={hw._id}>
                                            {hw.title} (Due: {new Date(hw.dueDate).toLocaleDateString()})
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <button className="erp-btn-primary full-width" onClick={handleLoadDashboard} disabled={!selectedHomeworkId}>
                            Load Evaluation Dashboard
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // Dashboard View
    const { homework } = reportData;

    return (
        <div className="erp-evaluate-container">
            {/* --- Header --- */}
            <div className="erp-dashboard-header">
                <button className="back-btn" onClick={() => setMode('filter')}>
                    <ArrowLeft size={20} />
                </button>
                <div className="header-info">
                    <div className="breadcrumb">
                        Class {homework.class}-{homework.section} &bull; {homework.subject}
                    </div>
                    <h1>{homework.title}</h1>
                    <div className="header-meta">
                        <span><Calendar size={14} /> Due: {new Date(homework.dueDate).toLocaleDateString()}</span>
                        <span>&bull;</span>
                        <span>Max Marks: {homework.totalMarks || 100}</span>
                    </div>
                </div>
                <div className="header-stats">
                    <div className="stat-item total">
                        <span className="label">Total</span>
                        <span className="value">{stats.total}</span>
                    </div>
                    <div className="stat-item submitted">
                        <span className="label">Submitted</span>
                        <span className="value">{stats.submitted}</span>
                    </div>
                    <div className="stat-item pending">
                        <span className="label">Pending</span>
                        <span className="value">{stats.pending}</span>
                    </div>
                    <div className="stat-item graded">
                        <span className="label">Evaluated</span>
                        <span className="value">{stats.evaluated}</span>
                    </div>
                </div>
            </div>

            {/* --- Toolbar --- */}
            <div className="erp-toolbar">
                <div className="search-bar">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="Search student by name or roll no..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <div className="filter-tabs">
                    {['All', 'Submitted', 'Pending', 'Graded', 'Late'].map(f => (
                        <button
                            key={f}
                            className={`filter-tab ${statusFilter === f ? 'active' : ''}`}
                            onClick={() => setStatusFilter(f)}
                        >
                            {f}
                        </button>
                    ))}
                </div>
            </div>

            {/* --- Table --- */}
            <div className="erp-table-wrapper">
                <table className="modern-table">
                    <thead>
                        <tr>
                            <th>Roll No</th>
                            <th>Student Name</th>
                            <th>Submission Date</th>
                            <th>Status</th>
                            <th>Marks</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredStudents.length === 0 ? (
                            <tr><td colSpan="6" className="no-data">No students found matching filters.</td></tr>
                        ) : (
                            filteredStudents.map(item => (
                                <tr key={item.studentId}>
                                    <td className="roll-col">{item.studentId}</td>
                                    <td>
                                        <div className="student-info">
                                            <div className="avatar-circle">{item.studentName.charAt(0)}</div>
                                            <span>{item.studentName}</span>
                                        </div>
                                    </td>
                                    <td>
                                        {item.submission ? (
                                            <div className="date-info">
                                                {new Date(item.submission.submittedAt).toLocaleDateString()}
                                                <small>{new Date(item.submission.submittedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</small>
                                            </div>
                                        ) : '-'}
                                    </td>
                                    <td>{renderBadge(item.status)}</td>
                                    <td>
                                        {item.submission?.status === 'Graded' ? (
                                            <span className="marks-display">{item.submission.marks} / {homework.totalMarks || 100}</span>
                                        ) : '-'}
                                    </td>
                                    <td>
                                        {item.submission ? (
                                            <button className="action-btn" onClick={() => openEvaluationPanel(item)}>
                                                Evaluate
                                            </button>
                                        ) : (
                                            <span className="text-muted">Not Submitted</span>
                                        )}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* --- Side Panel (Drawer) --- */}
            {activeStudent && (
                <>
                    <div className="drawer-overlay" onClick={closeEvaluationPanel} />
                    <div className="evaluation-drawer">
                        <div className="drawer-header">
                            <h2>Evaluate Submission</h2>
                            <button className="close-btn" onClick={closeEvaluationPanel}><X size={24} /></button>
                        </div>

                        <div className="drawer-content">
                            {/* Student Info */}
                            <div className="student-summary-card">
                                <div className="student-icon"><User size={24} /></div>
                                <div>
                                    <h3>{activeStudent.studentName}</h3>
                                    <p>Roll No: {activeStudent.studentId}</p>
                                </div>
                                <div className="submission-meta">
                                    {new Date(activeStudent.submission.submittedAt).toLocaleString()}
                                </div>
                            </div>

                            {/* Files */}
                            <div className="section-title">Submitted Files</div>
                            <div className="files-grid">
                                {activeStudent.submission.attachments && activeStudent.submission.attachments.length > 0 ? (
                                    activeStudent.submission.attachments.map((file, idx) => (
                                        <a
                                            key={idx}
                                            href={`${baseURL}/${file}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="file-card"
                                        >
                                            <FileText size={24} />
                                            <span>Document {idx + 1}</span>
                                            <Download size={16} className="dl-icon" />
                                        </a>
                                    ))
                                ) : (
                                    <p className="no-files">No files attached.</p>
                                )}
                            </div>

                            {/* Student Note */}
                            {activeStudent.submission.studentNote && (
                                <div className="student-note-box">
                                    <strong>Student Note:</strong>
                                    <p>{activeStudent.submission.studentNote}</p>
                                </div>
                            )}

                            {/* Evaluation Form */}
                            <div className="evaluation-form">
                                <div className="section-title">Evaluation</div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Marks (out of {homework.totalMarks || 100})</label>
                                        <input
                                            type="number"
                                            className="modern-input"
                                            value={evalForm.marks}
                                            onChange={e => setEvalForm({ ...evalForm, marks: e.target.value })}
                                            max={homework.totalMarks || 100}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Grade (Optional)</label>
                                        <input
                                            type="text"
                                            className="modern-input"
                                            value={evalForm.grade}
                                            onChange={e => setEvalForm({ ...evalForm, grade: e.target.value })}
                                            placeholder="A, B+, etc."
                                        />
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>Teacher Feedback</label>
                                    <textarea
                                        className="modern-textarea"
                                        value={evalForm.feedback}
                                        onChange={e => setEvalForm({ ...evalForm, feedback: e.target.value })}
                                        placeholder="Write constructive feedback here..."
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="drawer-footer">
                            <button className="cancel-footer-btn" onClick={closeEvaluationPanel}>Cancel</button>
                            <button className="save-footer-btn" onClick={handleSaveEvaluation}>
                                <Save size={18} /> Save Evaluation
                            </button>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default EvaluateHomework;
