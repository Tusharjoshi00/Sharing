import React, { useState, useEffect } from 'react';
import './ClassTeacherAssignment.css';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const API_BASE = 'http://localhost:5000';

const ClassTeacherAssignment = () => {
    const [classes, setClasses] = useState([]);
    const [selectedClass, setSelectedClass] = useState('');
    const [selectedSection, setSelectedSection] = useState('');
    const [teachers, setTeachers] = useState([]);
    const [selectedTeacher, setSelectedTeacher] = useState('');
    const [assignments, setAssignments] = useState([]);
    const [loading, setLoading] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const schoolId = localStorage.getItem('schoolId');
    const token = localStorage.getItem('token');

    useEffect(() => {
        fetchClasses();
        fetchTeachers();
        fetchAssignments();
    }, []);

    const headers = {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
    };

    const fetchClasses = async () => {
        try {
            const res = await fetch(`${API_BASE}/api/classes?schoolId=${schoolId}`, { headers });
            const data = await res.json();
            setClasses(data || []);
        } catch (error) {
            toast.error('Failed to fetch classes');
            console.error(error);
        }
    };

    const fetchTeachers = async () => {
        try {
            const res = await fetch(`${API_BASE}/api/staff/teachers?schoolId=${schoolId}`, { headers });
            const data = await res.json();
            if (data.success) {
                setTeachers(data.data || []);
            }
        } catch (error) {
            toast.error('Failed to fetch teachers');
            console.error(error);
        }
    };

    const fetchAssignments = async () => {
        try {
            const res = await fetch(`${API_BASE}/api/class-teacher/assignments?schoolId=${schoolId}`, { headers });
            const data = await res.json();
            if (data.success) {
                setAssignments(data.data || []);
            }
        } catch (error) {
            toast.error('Failed to fetch assignments');
            console.error(error);
        }
    };

    const handleClassChange = (e) => {
        setSelectedClass(e.target.value);
        setSelectedSection(''); // Reset section when class changes
    };

    const getSectionsForSelectedClass = () => {
        const classObj = classes.find(cls => cls._id === selectedClass);
        return classObj?.sections || [];
    };

    const handleAssign = async () => {
        if (!selectedClass || !selectedSection || !selectedTeacher) {
            toast.error('Please select class, section, and teacher');
            return;
        }

        setLoading(true);
        try {
            const classObj = classes.find(cls => cls._id === selectedClass);
            const className = `${classObj.baseName} ${selectedSection}`;

            const body = {
                schoolId,
                className,
                teacherId: selectedTeacher
            };

            let res;
            if (editMode && editingId) {
                // Update existing assignment
                res = await fetch(`${API_BASE}/api/class-teacher/assign/${editingId}`, {
                    method: 'PUT',
                    headers,
                    body: JSON.stringify(body)
                });
            } else {
                // Create new assignment
                res = await fetch(`${API_BASE}/api/class-teacher/assign`, {
                    method: 'POST',
                    headers,
                    body: JSON.stringify(body)
                });
            }

            const data = await res.json();

            if (data.success) {
                toast.success(editMode ? 'Assignment updated successfully!' : 'Class teacher assigned successfully!');
                resetForm();
                fetchAssignments();
            } else {
                toast.error(data.message || 'Failed to assign teacher');
            }
        } catch (error) {
            toast.error('An error occurred');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (assignment) => {
        // Parse className to get class and section
        const parts = assignment.className.split(' ');
        const section = parts[parts.length - 1];
        const className = parts.slice(0, -1).join(' ');

        const classObj = classes.find(cls => cls.baseName === className);

        if (classObj) {
            setSelectedClass(classObj._id);
            setSelectedSection(section);
            setSelectedTeacher(assignment.teacherId);
            setEditMode(true);
            setEditingId(assignment._id);
        }
    };

    const handleDelete = async (assignmentId) => {
        if (!window.confirm('Are you sure you want to unassign this class teacher?')) {
            return;
        }

        try {
            const res = await fetch(`${API_BASE}/api/class-teacher/assign/${assignmentId}?schoolId=${schoolId}`, {
                method: 'DELETE',
                headers
            });

            const data = await res.json();

            if (data.success) {
                toast.success('Class teacher unassigned successfully!');
                fetchAssignments();
            } else {
                toast.error(data.message || 'Failed to unassign teacher');
            }
        } catch (error) {
            toast.error('An error occurred');
            console.error(error);
        }
    };

    const resetForm = () => {
        setSelectedClass('');
        setSelectedSection('');
        setSelectedTeacher('');
        setEditMode(false);
        setEditingId(null);
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    return (
        <div className="class-teacher-assignment-container">
            <ToastContainer position="top-right" autoClose={3000} />

            <div className="assignment-header">
                <h2>Class Teacher Assignment</h2>
                <p className="subtitle">Assign teachers to classes and manage existing assignments</p>
            </div>

            {/* Assignment Form Card */}
            <div className="assignment-card">
                <h3>{editMode ? 'Edit Assignment' : 'New Assignment'}</h3>

                <div className="form-grid">
                    <div className="form-group">
                        <label>Select Class *</label>
                        <select
                            value={selectedClass}
                            onChange={handleClassChange}
                            disabled={loading}
                        >
                            <option value="">-- Choose Class --</option>
                            {classes.map(cls => (
                                <option key={cls._id} value={cls._id}>
                                    {cls.baseName}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Select Section *</label>
                        <select
                            value={selectedSection}
                            onChange={(e) => setSelectedSection(e.target.value)}
                            disabled={!selectedClass || loading}
                        >
                            <option value="">-- Choose Section --</option>
                            {getSectionsForSelectedClass().map(section => (
                                <option key={section} value={section}>
                                    {section}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Select Teacher *</label>
                        <select
                            value={selectedTeacher}
                            onChange={(e) => setSelectedTeacher(e.target.value)}
                            disabled={loading}
                        >
                            <option value="">-- Choose Teacher --</option>
                            {teachers.map(teacher => (
                                <option key={teacher._id} value={teacher._id}>
                                    {teacher.employeeName} ({teacher.designation || 'Teacher'})
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="form-actions">
                    <button
                        className="btn-assign"
                        onClick={handleAssign}
                        disabled={loading || !selectedClass || !selectedSection || !selectedTeacher}
                    >
                        {loading ? 'Processing...' : (editMode ? 'Update Assignment' : 'Assign Teacher')}
                    </button>

                    {editMode && (
                        <button
                            className="btn-cancel"
                            onClick={resetForm}
                            disabled={loading}
                        >
                            Cancel
                        </button>
                    )}
                </div>
            </div>

            {/* Assignments List */}
            <div className="assignments-list-card">
                <h3>Current Assignments</h3>

                {assignments.length === 0 ? (
                    <div className="no-data">
                        <p>No class teacher assignments found</p>
                    </div>
                ) : (
                    <div className="table-wrapper">
                        <table className="assignments-table">
                            <thead>
                                <tr>
                                    <th>Sr. No.</th>
                                    <th>Class & Section</th>
                                    <th>Teacher Name</th>
                                    <th>Designation</th>
                                    <th>Assigned Date</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {assignments.map((assignment, index) => (
                                    <tr key={assignment._id}>
                                        <td>{index + 1}</td>
                                        <td className="class-name">{assignment.className}</td>
                                        <td>{assignment.teacher}</td>
                                        <td>{assignment.designation}</td>
                                        <td>{formatDate(assignment.assignedAt)}</td>
                                        <td className="actions-cell">
                                            <button
                                                className="btn-edit"
                                                onClick={() => handleEdit(assignment)}
                                                title="Edit Assignment"
                                            >
                                                <i className="icon-edit">✏️</i> Edit
                                            </button>
                                            <button
                                                className="btn-delete"
                                                onClick={() => handleDelete(assignment._id)}
                                                title="Unassign Teacher"
                                            >
                                                <i className="icon-delete">🗑️</i> Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ClassTeacherAssignment;
