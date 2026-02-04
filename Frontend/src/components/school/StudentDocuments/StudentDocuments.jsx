import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { Search, FileText, Upload, Trash2, Eye, User, Filter, X, Download, HardDrive, CheckCircle, AlertCircle } from "lucide-react";
import "./StudentDocuments.css";

const API_BASE = "http://localhost:5000/api";

const StudentDocuments = () => {
    const [students, setStudents] = useState([]);
    const [classes, setClasses] = useState([]);
    const [sections, setSections] = useState([]);
    const [loading, setLoading] = useState(false);
    const [filters, setFilters] = useState({ class: "", section: "" });
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [newDoc, setNewDoc] = useState({ title: "", file: null });

    const schoolId = localStorage.getItem("schoolId");

    useEffect(() => {
        fetchClasses();
    }, []);

    const fetchClasses = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_BASE}/classes?schoolId=${schoolId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            setClasses(data || []);
        } catch (err) {
            console.error("Error fetching classes:", err);
        }
    };

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
        if (name === "class") {
            const selectedClass = classes.find(c => c.baseName === value);
            setSections(selectedClass ? selectedClass.sections : []);
            setFilters(prev => ({ ...prev, section: "" }));
        }
    };

    const fetchStudents = async () => {
        if (!filters.class || !filters.section) {
            return toast.warning("Please select both Class and Section");
        }
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_BASE}/students/by-class-section?class=${filters.class}&section=${filters.section}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();

            // We need full details to show documents, existing endpoint might only return basic info
            // Let's fetch full students list for this class/section if possible or map them
            // For now, let's assume the endpoint returns list and we fetch detail on click
            setStudents(data || []);
        } catch (err) {
            toast.error("Failed to fetch students");
        } finally {
            setLoading(false);
        }
    };

    const handleViewDocuments = async (student) => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_BASE}/students/${student._id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            setSelectedStudent(data);
            setIsModalOpen(true);
        } catch (err) {
            toast.error("Failed to fetch student details");
        }
    };

    const handleFileUpload = async (e) => {
        e.preventDefault();
        if (!newDoc.file) return toast.warning("Please select a file");

        setUploading(true);
        const formData = new FormData();
        formData.append("documents", newDoc.file);
        formData.append("title", newDoc.title);

        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_BASE}/students/${selectedStudent._id}/documents`, {
                method: "POST",
                headers: { 'Authorization': `Bearer ${token}` },
                body: formData
            });
            const data = await res.json();
            if (data.success) {
                toast.success("Document uploaded successfully");
                setSelectedStudent(prev => ({ ...prev, documents: data.documents }));
                setNewDoc({ title: "", file: null });
            } else {
                toast.error(data.message || "Upload failed");
            }
        } catch (err) {
            toast.error("Network error during upload");
        } finally {
            setUploading(false);
        }
    };

    const handleDeleteDoc = async (docIndex) => {
        if (!window.confirm("Are you sure you want to delete this document?")) return;

        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_BASE}/students/${selectedStudent._id}/documents/${docIndex}`, {
                method: "DELETE",
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (res.ok) {
                toast.success("Document deleted");
                setSelectedStudent(prev => {
                    const updated = { ...prev };
                    updated.documents.splice(docIndex, 1);
                    return updated;
                });
            }
        } catch (err) {
            toast.error("Failed to delete document");
        }
    };

    const filteredStudents = students.filter(s =>
        s.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.admissionNo.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="doc-mgmt-container">
            <div className="doc-mgmt-header">
                <div>
                    <h1><FileText className="title-icon" /> Student Document Management</h1>
                    <p>View, upload and manage academic & personal documents of students</p>
                </div>
                {/* <div className="doc-stats">
                    <div className="stat-card">
                        <HardDrive size={18} />
                        <span>Storage Integrated</span>
                    </div>
                </div> */}
            </div>

            <div className="doc-filter-section">
                <div className="filter-group">
                    <label><Filter size={14} /> Class</label>
                    <select name="class" value={filters.class} onChange={handleFilterChange}>
                        <option value="">Select Class</option>
                        {classes.map(c => <option key={c._id} value={c.baseName}>{c.baseName}</option>)}
                    </select>
                </div>
                <div className="filter-group">
                    <label><CheckCircle size={14} /> Section</label>
                    <select name="section" value={filters.section} onChange={handleFilterChange}>
                        <option value="">Select Section</option>
                        {sections.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                </div>
                <button className="fetch-btn" onClick={fetchStudents} disabled={loading}>
                    {loading ? "Fetching..." : "View Students"}
                </button>
                <div className="search-box">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="Search student by name or ID..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="students-grid">
                {filteredStudents.length > 0 ? (
                    filteredStudents.map(student => (
                        <div key={student._id} className="student-doc-card">
                            <div className="card-top">
                                <div className="student-avatar">
                                    <User size={24} />
                                </div>
                                <div className="student-info">
                                    <h3>{student.studentName}</h3>
                                    <span>#{student.admissionNo}</span>
                                </div>
                            </div>
                            <div className="card-bottom">
                                <button className="manage-docs-btn" onClick={() => handleViewDocuments(student)}>
                                    <Eye size={16} /> Manage Documents
                                </button>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="empty-state">
                        {loading ? (
                            <div className="loader-box">
                                <div className="spinner"></div>
                                <p>Loading records...</p>
                            </div>
                        ) : (
                            <>
                                <AlertCircle size={48} />
                                <p>No students found. Select filters to view records.</p>
                            </>
                        )}
                    </div>
                )}
            </div>

            {/* Document Manager Modal */}
            {isModalOpen && selectedStudent && (
                <div className="doc-modal-overlay">
                    <div className="doc-modal">
                        <div className="modal-header">
                            <div className="student-header-info">
                                <div className="header-avatar">
                                    {selectedStudent.basic?.photo ? (
                                        <img src={`http://localhost:5000${selectedStudent.basic.photo}`} alt="Student" />
                                    ) : <User size={30} />}
                                </div>
                                <div>
                                    <h2>{selectedStudent.basic?.firstName} {selectedStudent.basic?.lastName}</h2>
                                    <p>Class {selectedStudent.basic?.class} - {selectedStudent.basic?.section} | Roll #{selectedStudent.basic?.rollNo || 'N/A'}</p>
                                </div>
                            </div>
                            <button className="close-btn" onClick={() => setIsModalOpen(false)}><X />X</button>
                        </div>

                        <div className="modal-grid">
                            <div className="upload-section">
                                <h3><Upload size={16} /> Upload New Document</h3>
                                <form onSubmit={handleFileUpload}>
                                    <div className="form-group">
                                        <label>Document Title</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. Migration Certificate"
                                            value={newDoc.title}
                                            onChange={(e) => setNewDoc(prev => ({ ...prev, title: e.target.value }))}
                                            required
                                        />
                                    </div>
                                    <div className="file-upload-box">
                                        <input
                                            type="file"
                                            id="file-input"
                                            onChange={(e) => setNewDoc(prev => ({ ...prev, file: e.target.files[0] }))}
                                            required
                                        />
                                        <label htmlFor="file-input">
                                            <Upload size={24} />
                                            <span>{newDoc.file ? newDoc.file.name : "Click to select file"}</span>
                                        </label>
                                    </div>
                                    <button type="submit" className="upload-submit-btn" disabled={uploading}>
                                        {uploading ? "Uploading..." : "Start Upload"}
                                    </button>
                                </form>
                            </div>

                            <div className="docs-list-section">
                                <h3><FileText size={16} /> Available Documents ({selectedStudent.documents?.length || 0})</h3>
                                <div className="docs-scroll-area">
                                    {selectedStudent.documents && selectedStudent.documents.length > 0 ? (
                                        selectedStudent.documents.map((doc, idx) => (
                                            <div key={idx} className="doc-item">
                                                <div className="doc-icon">
                                                    <FileText size={20} />
                                                </div>
                                                <div className="doc-details">
                                                    <h4>{doc.title}</h4>
                                                    <p>{doc.fileName} • {new Date(doc.uploadedAt).toLocaleDateString()}</p>
                                                </div>
                                                <div className="doc-actions">
                                                    <a href={`http://localhost:5000${doc.filePath}`} target="_blank" rel="noreferrer" className="action-btn view">
                                                        <Download size={16} />
                                                    </a>
                                                    <button className="action-btn delete" onClick={() => handleDeleteDoc(idx)}>
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="no-docs">
                                            <AlertCircle size={32} />
                                            <p>No documents found for this student.</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default StudentDocuments;
