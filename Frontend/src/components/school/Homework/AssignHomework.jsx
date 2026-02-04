import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import {
    Plus,
    Upload,
    X,
    Calendar,
    BookOpen,
    Users,
    FileText,
    CheckCircle,
    Clock
} from 'lucide-react';
import './AssignHomework.css';

const AssignHomework = () => {
    const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    const [formData, setFormData] = useState({
        class: '',
        section: '',
        subject: '',
        title: '',
        description: '',
        dueDate: ''
    });
    const [attachments, setAttachments] = useState([]);
    const [loading, setLoading] = useState(false);
    const [recentHomework, setRecentHomework] = useState([]);
    const [classList, setClassList] = useState([]);
    const [availableSections, setAvailableSections] = useState([]);
    const [subjectList, setSubjectList] = useState([]);
    const [filteredSubjects, setFilteredSubjects] = useState([]);

    const schoolId = localStorage.getItem('schoolId') || "60d5f3f77a5e4b3e8c8e8b3a";

    useEffect(() => {
        fetchAcademicData();
        fetchRecentHomework();
    }, []);

    const fetchAcademicData = async () => {
        try {
            const [classesRes, subjectsRes] = await Promise.all([
                axios.get(`${baseURL}/api/classes?schoolId=${schoolId}`),
                axios.get(`${baseURL}/api/subjects?schoolId=${schoolId}`)
            ]);
            setClassList(classesRes.data);
            setSubjectList(subjectsRes.data);
        } catch (error) {
            console.error("Error fetching academic data:", error);
            toast.error("Failed to load classes or subjects");
        }
    };

    const fetchRecentHomework = async () => {
        try {
            const res = await axios.get(`${baseURL}/api/homework/list`);
            setRecentHomework(res.data);
        } catch (error) {
            console.error("Error fetching homework:", error);
            // toast.error("Failed to load recent homework");
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));

        if (name === 'class') {
            const selectedClass = classList.find(c => c.baseName === value);
            setAvailableSections(selectedClass ? selectedClass.sections : []);

            // Filter subjects that include this class name
            const relevantSubjects = subjectList.filter(sub =>
                sub.classes && sub.classes.includes(value)
            );
            setFilteredSubjects(relevantSubjects);

            // Reset section and subject when class changes
            setFormData(prev => ({ ...prev, class: value, section: '', subject: '' }));
        }
    };

    const handleFileChange = (e) => {
        setAttachments([...attachments, ...Array.from(e.target.files)]);
    };

    const removeFile = (index) => {
        setAttachments(attachments.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const data = new FormData();
            data.append('schoolId', schoolId);
            Object.keys(formData).forEach(key => data.append(key, formData[key]));
            attachments.forEach(file => data.append('attachments', file));

            await axios.post(`${baseURL}/api/homework/assign`, data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            toast.success("Homework assigned successfully!");
            setFormData({
                class: '',
                section: '',
                subject: '',
                title: '',
                description: '',
                dueDate: ''
            });
            setAttachments([]);
            fetchRecentHomework();
        } catch (error) {
            console.error("Error assigning homework:", error);
            toast.error(error.response?.data?.message || "Failed to assign homework");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="erp-homework-container">
            <div className="erp-page-headerhw">
                <div>
                    {/* <h1>Assign Homework</h1> */}
                </div>
            </div>

            <div className="erp-form-grid">
                <div className="erp-card" style={{ gridColumn: 'span 2' }}>
                    <div className="erp-card-header">
                        <h2><Plus size={20} style={{ marginRight: '8px', verticalAlign: 'text-bottom' }} /> New Assignment</h2>
                    </div>
                    <div className="erp-card-body">
                        <form onSubmit={handleSubmit}>
                            <div className="erp-form-grid">
                                <div className="erp-form-group">
                                    <label><Users size={16} /> Class</label>
                                    <select
                                        name="class"
                                        className="erp-select"
                                        value={formData.class}
                                        onChange={handleInputChange}
                                        required
                                    >
                                        <option value="">Select Class</option>
                                        {classList.map(c => <option key={c._id} value={c.baseName}>{c.baseName}</option>)}
                                    </select>
                                </div>
                                <div className="erp-form-group">
                                    <label><Users size={16} /> Section</label>
                                    <select
                                        name="section"
                                        className="erp-select"
                                        value={formData.section}
                                        onChange={handleInputChange}
                                        required
                                        disabled={!formData.class}
                                    >
                                        <option value="">Select Section</option>
                                        {availableSections.map(s => <option key={s} value={s}>{s}</option>)}
                                    </select>
                                </div>
                                <div className="erp-form-group">
                                    <label><BookOpen size={16} /> Subject</label>
                                    <select
                                        name="subject"
                                        className="erp-select"
                                        value={formData.subject}
                                        onChange={handleInputChange}
                                        required
                                        disabled={!formData.class}
                                    >
                                        <option value="">Select Subject</option>
                                        {filteredSubjects.map(s => <option key={s._id} value={s.name}>{s.name}</option>)}
                                    </select>
                                </div>
                                <div className="erp-form-group">
                                    <label><Calendar size={16} /> Due Date</label>
                                    <input
                                        type="date"
                                        name="dueDate"
                                        className="erp-input"
                                        value={formData.dueDate}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="erp-form-group" style={{ marginBottom: '20px' }}>
                                <label><FileText size={16} /> Title</label>
                                <input
                                    type="text"
                                    name="title"
                                    className="erp-input"
                                    placeholder="Enter homework title..."
                                    value={formData.title}
                                    onChange={handleInputChange}
                                    required
                                />
                            </div>

                            <div className="erp-form-group" style={{ marginBottom: '20px' }}>
                                <label>Description</label>
                                <textarea
                                    name="description"
                                    className="erp-textarea"
                                    placeholder="Detailed instructions for the students..."
                                    value={formData.description}
                                    onChange={handleInputChange}
                                    required
                                />
                            </div>

                            <div className="erp-form-group" style={{ marginBottom: '24px' }}>
                                <label>Attachments</label>
                                <div className="erp-file-upload" onClick={() => document.getElementById('file-upload').click()}>
                                    <Upload className="erp-upload-icon" />
                                    <p className="erp-upload-text">Click to upload files (PDF, Images, Docx)</p>
                                    <input
                                        type="file"
                                        id="file-upload"
                                        hidden
                                        multiple
                                        onChange={handleFileChange}
                                    />
                                </div>
                                <div className="erp-file-preview">
                                    {attachments.map((file, i) => (
                                        <div key={i} className="erp-file-tag">
                                            {file.name}
                                            <X size={14} style={{ cursor: 'pointer' }} onClick={() => removeFile(i)} />
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div style={{ textAlign: 'right' }}>
                                <button type="submit" className="erp-btn-primary" disabled={loading}>
                                    {loading ? 'Assigning...' : 'Assign Homework'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>

                <div className="erp-card">
                    <div className="erp-card-header">
                        <h2><Clock size={20} style={{ marginRight: '8px', verticalAlign: 'text-bottom' }} /> Recent Assignments</h2>
                    </div>
                    <div className="erp-card-body" style={{ padding: '0' }}>
                        {recentHomework.length === 0 ? (
                            <div style={{ padding: '32px', textAlign: 'center', color: '#94a3b8' }}>
                                No assignments yet.
                            </div>
                        ) : (
                            <table className="erp-table">
                                <thead>
                                    <tr>
                                        <th>Title</th>
                                        <th>Class</th>
                                        <th>Due</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {recentHomework.slice(0, 5).map(hw => (
                                        <tr key={hw._id}>
                                            <td>
                                                <div style={{ fontWeight: '500' }}>{hw.title}</div>
                                                <div style={{ fontSize: '12px', color: '#64748b' }}>{hw.subject}</div>
                                            </td>
                                            <td>{hw.class}-{hw.section}</td>
                                            <td>{new Date(hw.dueDate).toLocaleDateString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AssignHomework;
