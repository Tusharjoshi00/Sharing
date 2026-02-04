import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import {
  BookPlus,
  Trash2,
  Edit,
  BookOpen,
  Users,
  Search,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  GraduationCap,
  Layers,
  Settings2,
  X
} from 'lucide-react';
import './Subjectmaster.css';

const Subjectmaster = () => {
  const [subjects, setSubjects] = useState([]);
  const [classes, setClasses] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const [form, setForm] = useState({
    name: '',
    area: 'Scholastic',
    addInExam: 'Yes',
    type: 'mandatory',
    classes: []
  });

  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
  const schoolId = localStorage.getItem('schoolId');

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setIsLoading(true);
    try {
      const [subjectsRes, classesRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/api/subjects?schoolId=${schoolId}`),
        axios.get(`${API_BASE_URL}/api/classes?schoolId=${schoolId}`)
      ]);
      setSubjects(Array.isArray(subjectsRes.data) ? subjectsRes.data : []);
      setClasses(classesRes.data.map(cls => cls.baseName) || []);
    } catch {
      toast.error('Failed to load initial data');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchSubjects = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/subjects?schoolId=${schoolId}`);
      setSubjects(Array.isArray(res.data) ? res.data : []);
    } catch {
      toast.error('Failed to refresh subjects');
    }
  };

  const toggleClass = (cls) => {
    setForm(prev => {
      const exists = prev.classes.includes(cls);
      return {
        ...prev,
        classes: exists
          ? prev.classes.filter(c => c !== cls)
          : [...prev.classes, cls]
      };
    });
  };

  const toggleAllClasses = () => {
    setForm(prev => ({
      ...prev,
      classes: prev.classes.length === classes.length ? [] : [...classes]
    }));
  };

  const handleSubmit = async () => {
    if (!form.name.trim()) {
      return toast.warning('Please enter Subject Name');
    }

    const payload = editingId ? { id: editingId, schoolId, ...form } : { ...form, schoolId };
    setIsLoading(true);

    try {
      const res = await axios.post(`${API_BASE_URL}/api/subjects/save`, payload);
      if (res.status === 200 || res.status === 201) {
        toast.success(editingId ? 'Subject updated successfully' : 'Subject saved successfully');
        resetForm();
        fetchSubjects();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setForm({
      name: '',
      area: 'Scholastic',
      addInExam: 'Yes',
      type: 'mandatory',
      classes: []
    });
    setEditingId(null);
    setIsOpen(false);
  };

  const handleEdit = (sub) => {
    setForm({
      name: sub.name,
      area: sub.area,
      addInExam: sub.addInExam,
      type: sub.type,
      classes: sub.classes || []
    });
    setEditingId(sub._id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this subject?')) return;
    try {
      await axios.delete(`${API_BASE_URL}/api/subjects/${id}`);
      toast.success('Subject deleted');
      fetchSubjects();
    } catch {
      toast.error('Delete failed');
    }
  };

  const filteredSubjects = subjects.filter(sub =>
    sub.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    sub.area.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="sm-dashboard-container">
      {/* Page Header */}
      <div className="sm-page-header">
        <div className="sm-header-content">
          <div>
            <h1>Subject Master</h1>
            <p className="sm-subtitle">Configure and manage academic subjects</p>
          </div>
          <div className="sm-header-stats">
            <div className="sm-stat-item">
              <span className="sm-stat-label">Total Subjects</span>
              <span className="sm-stat-value">{subjects.length}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="sm-content-grid">
        {/* Left Column: Form */}
        <div className="sm-form-section">
          <div className="sm-card sm-main-card">
            <div className="sm-card-header">
              <div className="sm-header-title">
                {editingId ? <Edit size={20} className="sm-icon-primary" /> : <BookPlus size={20} className="sm-icon-primary" />}
                <h2>{editingId ? 'Edit Subject' : 'New Academic Subject'}</h2>
              </div>
              {editingId && (
                <button className="sm-btn-text" onClick={resetForm}>Cancel</button>
              )}
            </div>

            <div className="sm-card-body">
              <div className="sm-form-group">
                <label>Subject Name *</label>
                <div className="sm-input-wrapper">
                  <span className="sm-input-icon"><BookOpen size={18} /></span>
                  <input
                    className="sm-input-field"
                    value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Mathematics"
                  />
                </div>
              </div>

              <div className="sm-form-row">
                <div className="sm-form-group half">
                  <label>Area</label>
                  <div className="sm-select-wrapper">
                    <span className="sm-select-icon"><Layers size={18} /></span>
                    <select
                      className="sm-select-input"
                      value={form.area}
                      onChange={e => setForm({ ...form, area: e.target.value })}
                    >
                      <option>Scholastic</option>
                      <option>Co-Scholastic</option>
                      <option>Other Subject</option>
                      <option>AdditionalSubjects</option>
                    </select>
                  </div>
                </div>

                <div className="sm-form-group half">
                  <label>Type</label>
                  <div className="sm-select-wrapper">
                    <span className="sm-select-icon"><Settings2 size={18} /></span>
                    <select
                      className="sm-select-input"
                      value={form.type}
                      onChange={e => setForm({ ...form, type: e.target.value })}
                    >
                      <option value="mandatory">Mandatory</option>
                      <option value="optional">Optional</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="sm-form-row">
                <div className="sm-form-group half">
                  <label>Add In Exam</label>
                  <div className="sm-select-wrapper">
                    <span className="sm-select-icon"><CheckCircle2 size={18} /></span>
                    <select
                      className="sm-select-input"
                      value={form.addInExam}
                      onChange={e => setForm({ ...form, addInExam: e.target.value })}
                    >
                      <option>Yes</option>
                      <option>No</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="sm-class-selector-module">
                <div className="sm-module-header">
                  <label>Map to Classes</label>
                  <div className="sm-module-actions">
                    <button
                      type="button"
                      className="sm-action-link"
                      onClick={toggleAllClasses}
                    >
                      {form.classes.length === classes.length ? 'Deselect All' : 'Select All'}
                    </button>
                  </div>
                </div>

                {form.classes.length > 0 && (
                  <div className="sm-selected-preview">
                    {form.classes.map(cls => (
                      <span key={cls} className="sm-selected-tag">
                        {cls} <X size={10} onClick={() => toggleClass(cls)} />
                      </span>
                    ))}
                  </div>
                )}

                <div className="sm-grid-label">Available Classes</div>
                <div className="sm-class-grid-container">
                  <div className="sm-class-chip-grid">
                    {classes
                      .map(cls => {
                        const isSelected = form.classes.includes(cls);
                        return (
                          <div
                            key={cls}
                            className={`sm-selectable-chip ${isSelected ? 'selected' : ''}`}
                            onClick={() => toggleClass(cls)}
                          >
                            <div className="sm-chip-check">
                              {isSelected && <CheckCircle2 size={12} />}
                            </div>
                            <span>{cls}</span>
                          </div>
                        );
                      })}
                  </div>
                </div>
                <div className="sm-selection-summary">
                  {form.classes.length} classes selected
                </div>
              </div>

              <button className="sm-btn-primary full-width" onClick={handleSubmit} disabled={isLoading}>
                {isLoading ? 'Processing...' : (
                  <>
                    <CheckCircle2 size={18} /> {editingId ? 'Update Subject' : 'Save Subject'}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: List */}
        <div className="sm-list-section">
          <div className="sm-card">
            <div className="sm-card-header">
              <div className="sm-header-title">
                <GraduationCap size={20} className="sm-icon-secondary" />
                <h2>Current Subjects</h2>
              </div>
              <div className="sm-search-bar">
                <Search size={16} />
                <input
                  type="text"
                  placeholder="Search subjects..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <div className="sm-list-container">
              {filteredSubjects.length === 0 ? (
                <div className="sm-empty-state">
                  <AlertCircle size={40} />
                  <p>No subjects found.</p>
                </div>
              ) : (
                <div className="sm-data-list">
                  {filteredSubjects.map(sub => (
                    <div className="sm-subject-card" key={sub._id}>
                      <div className="sm-card-top">
                        <div className="sm-sub-info">
                          <h3>{sub.name}</h3>
                          <div className="sm-badge-row">
                            <span className={`sm-badge ${sub.type}`}>{sub.area}</span>
                            <span className="sm-badge neutral">{sub.type}</span>
                          </div>
                        </div>
                        <div className="sm-card-actions">
                          <button onClick={() => handleEdit(sub)} className="sm-icon-btn edit"><Edit size={16} /></button>
                          <button onClick={() => handleDelete(sub._id)} className="sm-icon-btn delete"><Trash2 size={16} /></button>
                        </div>
                      </div>
                      <div className="sm-card-bottom">
                        <div className="sm-class-tags">
                          <Users size={14} />
                          {sub.classes && sub.classes.length > 0 ? (
                            sub.classes.map(c => <span key={c} className="sm-tag">{c}</span>)
                          ) : <span className="sm-no-classes">No classes assigned</span>}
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

export default Subjectmaster;