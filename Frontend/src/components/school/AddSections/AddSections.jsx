import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import {
  Puzzle,
  Trash2,
  Plus,
  Layers,
  Search,
  CheckCircle2,
  ChevronRight,
  LayoutGrid,
  X,
  PlusCircle,
  HelpCircle,
  Hash
} from 'lucide-react';
import './AddSections.css';

const AddSections = () => {
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [sectionInput, setSectionInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
  const schoolId = localStorage.getItem('schoolId');

  const fetchClasses = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/classes?schoolId=${schoolId}`);
      setClasses(res.data || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load institutional classes');
    }
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  const handleAddSection = async () => {
    if (!selectedClass) return toast.warning('Please select a target class');
    if (!sectionInput.trim()) return toast.warning('Enter a section label (e.g., A)');

    const section = sectionInput.trim().toUpperCase();
    setIsLoading(true);
    try {
      await axios.post(`${API_BASE_URL}/api/classes/${selectedClass}/section`, { section });
      toast.success(`Section ${section} successfully mapped!`);
      setSectionInput('');
      fetchClasses();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Mapping failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveSection = async (classId, section) => {
    if (!window.confirm(`Unmap Section ${section} from class record?`)) return;
    try {
      await axios.delete(`${API_BASE_URL}/api/classes/${classId}/section/${section}`);
      toast.success('Section unmapped successfully');
      fetchClasses();
    } catch (err) {
      toast.error('Failed to update class records');
    }
  };

  const filteredClasses = classes.filter(cls =>
    cls.baseName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalSections = classes.reduce((acc, cls) => acc + (cls.sections?.length || 0), 0);

  return (
    <div className="as-dashboard-container">
      {/* Page Header */}
      <div className="as-page-header">
        <div className="as-header-content">
          <div>
            <h1>Section Allocation Master</h1>
            <p className="as-subtitle">Map and manage specific sections for academic levels</p>
          </div>
          <div className="as-header-stats">
            <div className="as-stat-item">
              <span className="as-stat-label">Mapped Sections</span>
              <span className="as-stat-value">{totalSections}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="as-content-grid">
        {/* Left Column: Form */}
        <div className="as-form-section">
          <div className="as-card as-main-card">
            <div className="as-card-header">
              <div className="as-header-title">
                <Puzzle size={20} className="as-icon-primary" />
                <h2>New Section Mapping</h2>
              </div>
            </div>

            <div className="as-card-body">
              <div className="as-form-group">
                <label>Target Class *</label>
                <div className="as-select-wrapper">
                  <span className="as-select-icon"><LayoutGrid size={18} /></span>
                  <select
                    className="as-select-input"
                    value={selectedClass}
                    onChange={(e) => setSelectedClass(e.target.value)}
                  >
                    <option value="">Select Class...</option>
                    {classes.map(cls => (
                      <option key={cls._id} value={cls._id}>{cls.baseName}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="as-form-group">
                <label>Section*</label>
                <div className="as-input-wrapper">
                  <span className="as-input-icon"><Hash size={18} /></span>
                  <input
                    className="as-input-field"
                    type="text"
                    placeholder="     e.g. A, B, C"
                    value={sectionInput}
                    onChange={(e) => setSectionInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddSection()}
                    disabled={isLoading}
                  />
                </div>
              </div>

              <button className="as-btn-primary full-width" onClick={handleAddSection} disabled={isLoading || !selectedClass || !sectionInput.trim()}>
                {isLoading ? 'Updating records...' : (
                  <>
                    <PlusCircle size={18} /> Map Section
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: List */}
        <div className="as-list-section">
          <div className="as-card">
            <div className="as-card-header">
              <div className="as-header-title">
                <Layers size={20} className="as-icon-secondary" />
                <h2>Section Directory</h2>
              </div>
              <div className="as-search-bar">
                <Search size={16} />
                <input
                  type="text"
                  placeholder="   Filter classes..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <div className="as-list-container">
              {filteredClasses.length === 0 ? (
                <div className="as-empty-state">
                  <HelpCircle size={40} />
                  <p>No class records to display.</p>
                </div>
              ) : (
                <div className="as-card-list">
                  {filteredClasses.map(cls => (
                    <div key={cls._id} className="as-mapping-card">
                      <div className="as-mapping-header">
                        <h3>{cls.baseName}</h3>
                        <span className="as-count-badge">{cls.sections?.length || 0}</span>
                      </div>
                      <div className="as-mapping-body">
                        {(!cls.sections || cls.sections.length === 0) ? (
                          <p className="as-no-data">Unmapped class</p>
                        ) : (
                          <div className="as-tag-grid">
                            {cls.sections.map(sec => (
                              <div key={sec} className="as-section-tag">
                                <span>{sec}</span>
                                <button onClick={() => handleRemoveSection(cls._id, sec)} className="as-tag-remove">
                                  <X size={12} />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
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

export default AddSections;