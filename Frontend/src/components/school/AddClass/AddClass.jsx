import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import {
  PlusCircle,
  Trash2,
  Edit,
  Layers,
  Search,
  CheckCircle2,
  ChevronRight,
  School,
  ArrowRight,
  Info
} from 'lucide-react';
import './AddClass.css';

const AddClass = () => {
  const [className, setClassName] = useState('');
  const [classList, setClassList] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/classes';
  const schoolId = localStorage.getItem('schoolId');

  const fetchClasses = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}?schoolId=${schoolId}`);
      setClassList(Array.isArray(res.data) ? res.data : (res.data?.data || []));
    } catch (err) {
      console.error(err);
      toast.error('Failed to load classes');
    }
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  const handleSave = async () => {
    const trimmed = className.trim();
    if (!trimmed) return toast.warning('Please enter a class name');

    setIsLoading(true);
    const payload = {
      schoolId,
      baseName: `CLASS ${trimmed.toUpperCase()}`
    };

    const isEdit = !!editingId;
    const url = isEdit ? `${API_BASE_URL}/${editingId}` : `${API_BASE_URL}/add`;
    const method = isEdit ? 'put' : 'post';

    try {
      await axios[method](url, payload);
      toast.success(isEdit ? 'Class updated successfully!' : 'Class added successfully!');
      setClassName('');
      setEditingId(null);
      fetchClasses();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (cls) => {
    setEditingId(cls._id);
    setClassName(cls.baseName.replace(/^CLASS\s+/i, ''));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this class?')) return;
    try {
      await axios.delete(`${API_BASE_URL}/${id}`);
      toast.success('Class deleted');
      fetchClasses();
    } catch (err) {
      toast.error('Failed to delete class');
    }
  };

  const filteredClasses = classList.filter(cls =>
    cls.baseName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="ac-dashboard-container">
      {/* Page Header */}
      <div className="ac-page-header">
        <div className="ac-header-content">
          <div>
            <h1>Class Management Master</h1>
            <p className="ac-subtitle">Define and organize academic levels for your institution</p>
          </div>
          <div className="ac-header-stats">
            <div className="ac-stat-item">
              <span className="ac-stat-label">Total Classes</span>
              <span className="ac-stat-value">{classList.length}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="ac-content-grid">
        {/* Left Column: Form */}
        <div className="ac-form-section">
          <div className="ac-card ac-main-card">
            <div className="ac-card-header">
              <div className="ac-header-title">
                {editingId ? <Edit size={20} className="ac-icon-primary" /> : <PlusCircle size={20} className="ac-icon-primary" />}
                <h2>{editingId ? 'Modify Class Name' : 'Register New Class'}</h2>
              </div>
              {editingId && (
                <button className="ac-btn-text" onClick={() => { setEditingId(null); setClassName(''); }}>Cancel</button>
              )}
            </div>

            <div className="ac-card-body">
              <div className="ac-form-group">
                <label>Class Name/Level *</label>
                <div className="ac-input-wrapper">
                  <span className="ac-input-icon"><Layers size={18} /></span>
                  <input
                    className="ac-input-field"
                    type="text"
                    placeholder="e.g. 10, 11, Nursery, KG"
                    value={className}
                    onChange={(e) => setClassName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSave()}
                    disabled={isLoading}
                  />
                </div>
                <p className="ac-hint"><Info size={12} /> System automatically prefixes 'CLASS' to the name (e.g., CLASS 10)</p>
              </div>

              <button className="ac-btn-primary full-width" onClick={handleSave} disabled={isLoading || !className.trim()}>
                {isLoading ? 'Processing institutional record...' : (
                  <>
                    <CheckCircle2 size={18} /> {editingId ? 'Update Record' : 'Enroll Class'}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: List */}
        <div className="ac-list-section">
          <div className="ac-card">
            <div className="ac-card-header">
              <div className="ac-header-title">
                <School size={20} className="ac-icon-secondary" />
                <h2>Institutional Classes</h2>
              </div>
              <div className="ac-search-bar">
                <Search size={16} />
                <input
                  type="text"
                  placeholder="Quick lookup..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <div className="ac-list-container">
              {filteredClasses.length === 0 ? (
                <div className="ac-empty-state">
                  <Layers size={40} />
                  <p>No class structures defined.</p>
                </div>
              ) : (
                <div className="ac-data-list">
                  {filteredClasses.map((cls) => (
                    <div className="ac-class-card" key={cls._id}>
                      <div className="ac-card-left">
                        <div className="ac-class-indicator"><ArrowRight size={14} /></div>
                        <h3>{cls.baseName}</h3>
                      </div>
                      <div className="ac-card-actions">
                        <button onClick={() => handleEdit(cls)} className="ac-icon-btn edit" title="Edit Record"><Edit size={16} /></button>
                        <button onClick={() => handleDelete(cls._id)} className="ac-icon-btn delete" title="Remove Record"><Trash2 size={16} /></button>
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

export default AddClass;