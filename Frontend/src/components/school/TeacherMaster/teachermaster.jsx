import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import {
  UserPlus,
  Trash2,
  Edit,
  Plus,
  BookOpen,
  Users,
  GraduationCap,
  Calendar,
  Search,
  CheckCircle2,
  AlertCircle,
  ChevronRight
} from 'lucide-react';
import './TeacherMaster.css';

const TeacherMaster = () => {
  const [selectedTeacher, setSelectedTeacher] = useState('');
  const [currentTeacherName, setCurrentTeacherName] = useState('');
  const [allClasses, setAllClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [rows, setRows] = useState([
    { allocationId: null, class: '', section: '', subject: '', sections: [] },
    { allocationId: null, class: '', section: '', subject: '', sections: [] },
  ]);
  const [allAllocations, setAllAllocations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
  const SCHOOL_ID = localStorage.getItem('schoolId') || "000000000000000000000001";

  const resetForm = () => {
    setRows([
      { allocationId: null, class: '', section: '', subject: '', sections: [] },
      { allocationId: null, class: '', section: '', subject: '', sections: [] },
    ]);
    setSelectedTeacher('');
    setCurrentTeacherName('');
    setEditingId(null);
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setIsLoading(true);
    try {
      const [classesRes, subjectsRes, teachersRes, allocationsRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/api/classes?schoolId=${SCHOOL_ID}`),
        axios.get(`${API_BASE_URL}/api/subjects?schoolId=${SCHOOL_ID}`),
        axios.get(`${API_BASE_URL}/api/staff/teachers?schoolId=${SCHOOL_ID}`),
        axios.get(`${API_BASE_URL}/api/allocations/all?schoolId=${SCHOOL_ID}`)
      ]);

      setAllClasses(classesRes.data || []);
      setSubjects(Array.isArray(subjectsRes.data) ? subjectsRes.data : []);
      setTeachers(teachersRes.data?.data || []);
      setAllAllocations(allocationsRes.data?.data || []);
    } catch (e) {
      console.error(e);
      toast.error("Failed to load data");
    } finally {
      setIsLoading(false);
    }
  };

  const refreshAllocations = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/allocations/all?schoolId=${SCHOOL_ID}`);
      setAllAllocations(res.data?.data || []);
    } catch (e) {
      console.error(e);
    }
  };

  const addRow = () => {
    if (rows.length < 20) {
      setRows([...rows, { allocationId: null, class: '', section: '', subject: '', sections: [] }]);
    } else toast.warning('Maximum 20 rows allowed');
  };

  const updateRow = (index, field, value) => {
    const newRows = [...rows];
    newRows[index] = {
      ...newRows[index],
      [field]: value
    };

    if (field === 'class') {
      const cls = allClasses.find(c => c.baseName === value);
      newRows[index].sections = cls?.sections || [];
      newRows[index].section = '';
    }
    setRows(newRows);
  };

  const handleTeacherChange = (e) => {
    const tid = e.target.value;
    setSelectedTeacher(tid);
    const t = teachers.find(te => te._id === tid);
    setCurrentTeacherName(t ? t.employeeName : '');
  };

  const handleDelete = async (allocationId) => {
    if (!window.confirm('Are you sure you want to delete this allocation?')) return;
    setIsLoading(true);
    try {
      await axios.delete(`${API_BASE_URL}/api/allocations/${allocationId}`, {
        data: { schoolId: SCHOOL_ID }
      });
      toast.success('Allocation deleted successfully');
      refreshAllocations();
    } catch (e) {
      console.error(e);
      toast.error('Delete failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (allocation) => {
    const cls = allClasses.find(c => c.baseName === allocation.class);
    setRows([
      {
        allocationId: allocation._id,
        class: allocation.class,
        section: allocation.section || '',
        subject: allocation.subject,
        sections: cls?.sections || [],
      }
    ]);
    setSelectedTeacher(allocation.teacher);
    setCurrentTeacherName(allocation.teacherName);
    setEditingId(allocation._id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSave = async () => {
    if (!selectedTeacher) return toast.error('Please select a teacher');

    const allocations = rows
      .filter((row) => row.class && row.subject)
      .map((row) => ({
        class: row.class,
        section: row.section || '',
        subject: row.subject,
      }));

    if (allocations.length === 0) return toast.error('Please add at least one valid allocation');

    setIsLoading(true);
    try {
      if (editingId) {
        await axios.put(`${API_BASE_URL}/api/allocations/${editingId}`, {
          ...allocations[0],
          teacher: selectedTeacher,
          schoolId: SCHOOL_ID,
        });
        toast.success('Allocation updated successfully');
      } else {
        await axios.post(`${API_BASE_URL}/api/allocations`, {
          teacher: selectedTeacher,
          allocations,
          schoolId: SCHOOL_ID
        });
        toast.success('Allocations saved successfully');
      }
      refreshAllocations();
      resetForm();
    } catch (e) {
      console.error(e);
      toast.error(e.response?.data?.message || 'Operation failed');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredAllocations = allAllocations.filter(alloc =>
    alloc.teacherName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    alloc.class?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    alloc.subject?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="tm-dashboard-container">
      {/* Page Header */}
      <div className="tm-page-header">
        <div className="tm-header-content">
          <div>
            <h1>Subject Allocation Master</h1>
            <p className="tm-subtitle">Assign subjects and classes to teachers efficiently</p>
          </div>
          <div className="tm-header-stats">
            <div className="tm-stat-item">
              <span className="tm-stat-label">Total Teachers</span>
              <span className="tm-stat-value">{teachers.length}</span>
            </div>
            <div className="tm-stat-divider"></div>
            <div className="tm-stat-item">
              <span className="tm-stat-label">Allocations</span>
              <span className="tm-stat-value">{allAllocations.length}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="tm-content-grid">
        {/* Left Column: Allocation Form */}
        <div className="tm-form-section">
          <div className="tm-card tm-main-card">
            <div className="tm-card-header">
              <div className="tm-header-title">
                {editingId ? <Edit size={20} className="tm-icon-primary" /> : <UserPlus size={20} className="tm-icon-primary" />}
                <h2>{editingId ? 'Edit Allocation' : 'New Subject Allocation'}</h2>
              </div>
              {editingId && (
                <button className="tm-btn-text" onClick={resetForm}>Cancel Edit</button>
              )}
            </div>

            <div className="tm-card-body">
              <div className="tm-teacher-picker">
                <label>Select Teacher <AlertCircle size={14} className="tm-hint-icon" title="Required" /></label>
                <div className="tm-select-wrapper">
                  <span className="tm-select-icon"><Users size={18} /></span>
                  <select
                    value={selectedTeacher}
                    onChange={handleTeacherChange}
                    disabled={isLoading || editingId}
                    className="tm-select-input"
                  >
                    <option value="">Choose a teacher...</option>
                    {teachers.map(t => (
                      <option key={t._id} value={t._id}>{t.employeeName} ({t.designation || 'Teacher'})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="tm-table-wrapper">
                <table className="tm-entry-table">
                  <thead>
                    <tr>
                      <th width="80">S.No</th>
                      <th>Class Name</th>
                      <th>Section</th>
                      <th>Subject</th>
                      <th width="60"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row, index) => (
                      <tr key={index} className={row.class ? 'active-row' : ''}>
                        <td className="tm-td-serial">{index + 1}</td>
                        <td>
                          <select
                            value={row.class}
                            onChange={e => updateRow(index, 'class', e.target.value)}
                            className="tm-table-select"
                          >
                            <option value="">Select Class</option>
                            {allClasses.map(cls => <option key={cls._id} value={cls.baseName}>{cls.baseName}</option>)}
                          </select>
                        </td>
                        <td>
                          <select
                            value={row.section}
                            onChange={e => updateRow(index, 'section', e.target.value)}
                            disabled={!row.class}
                            className="tm-table-select"
                          >
                            <option value="">{row.sections.length > 0 ? 'Select Section' : 'N/A'}</option>
                            {row.sections.map(sec => <option key={sec} value={sec}>{sec}</option>)}
                          </select>
                        </td>
                        <td>
                          <select
                            value={row.subject}
                            onChange={e => updateRow(index, 'subject', e.target.value)}
                            disabled={!row.class}
                            className="tm-table-select"
                          >
                            <option value="">Select Subject</option>
                            {subjects
                              .filter(sub => !row.class || sub.classes?.includes(row.class))
                              .map(sub => <option key={sub._id} value={sub.name}>{sub.name}</option>)}
                          </select>
                        </td>
                        <td>
                          {rows.length > 1 && !editingId && (
                            <button
                              className="tm-row-delete"
                              onClick={() => setRows(rows.filter((_, i) => i !== index))}
                              title="Remove Row"
                            >
                              <Plus size={16} className="tm-rotate-icon" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="tm-form-actions">
                {!editingId && (
                  <button className="tm-btn-secondary" onClick={addRow} disabled={isLoading || rows.length >= 20}>
                    <Plus size={18} /> Add More Rows
                  </button>
                )}
                <button className="tm-btn-primary" onClick={handleSave} disabled={isLoading || !selectedTeacher}>
                  {isLoading ? 'Processing...' : (
                    <>
                      <CheckCircle2 size={18} /> {editingId ? 'Update Allocation' : 'Save Allocations'}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Allocation List */}
        <div className="tm-list-section">
          <div className="tm-card">
            <div className="tm-card-header">
              <div className="tm-header-title">
                <GraduationCap size={20} className="tm-icon-secondary" />
                <h2>Current Allocations</h2>
              </div>
              <div className="tm-search-bar">
                <Search size={16} />
                <input
                  type="text"
                  placeholder="Search allocations..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <div className="tm-list-container">
              {filteredAllocations.length === 0 ? (
                <div className="tm-empty-state">
                  <AlertCircle size={40} />
                  <p>No allocations found.</p>
                </div>
              ) : (
                <div className="tm-data-list">
                  {filteredAllocations.map((alloc, index) => (
                    <div className="tm-allocation-card" key={alloc._id}>
                      <div className="tm-alloc-header">
                        <div className="tm-alloc-teacher">
                          <div className="tm-avatar">{alloc.teacherName?.charAt(0)}</div>
                          <div>
                            <h3>{alloc.teacherName}</h3>
                            <span className="tm-alloc-date"><Calendar size={12} /> {new Date(alloc.allocatedAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <div className="tm-alloc-actions">
                          <button onClick={() => handleEdit(alloc)} className="tm-icon-btn edit" title="Edit">
                            <Edit size={16} />
                          </button>
                          <button onClick={() => handleDelete(alloc._id)} className="tm-icon-btn delete" title="Delete">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                      <div className="tm-alloc-details">
                        <div className="tm-detail-badge">
                          <Users size={14} /> {alloc.class} {alloc.section && ` - ${alloc.section}`}
                        </div>
                        <div className="tm-detail-badge secondary">
                          <BookOpen size={14} /> {alloc.subject}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherMaster;
