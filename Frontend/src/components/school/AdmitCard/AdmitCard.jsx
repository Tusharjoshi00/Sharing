import React, { useState, useEffect } from 'react';
import './AdmitCard.css';
import { FaList } from "react-icons/fa";
import { PiNotepadThin } from "react-icons/pi";
import { MdOutlineSearch } from "react-icons/md";
import { LuNotepadText } from "react-icons/lu";
import { AiOutlinePrinter } from "react-icons/ai";
import { FaBook } from "react-icons/fa";

const AdmitCard = () => {
  const [filters, setFilters] = useState({
    exam: '',
    class: '',
    section: ''
  });

  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [schoolInfo, setSchoolInfo] = useState(null);
  const [mode, setMode] = useState('Academics');
  const [allSubjects, setAllSubjects] = useState([]);
  const [showExamPopup, setShowExamPopup] = useState(false);
  const [examDetails, setExamDetails] = useState(
    Array(10).fill().map(() => ({ subject: '', date: '', time: '' }))
  );

  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [printView, setPrintView] = useState(null);
  const [selectAll, setSelectAll] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [entriesPerPage, setEntriesPerPage] = useState(10);

  const schoolId = localStorage.getItem('schoolId');

  // Fetch school info
  useEffect(() => {
    const fetchSchoolInfo = async () => {
      if (!schoolId) return;
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`/api/schoolinfo?schoolId=${schoolId}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        const data = await response.json();
        setSchoolInfo(data.data || data);
      } catch (err) {
        console.warn("School info not found:", err);
      }
    };
    fetchSchoolInfo();
  }, [schoolId]);

  // Fetch classes on component mount
  useEffect(() => {
    const fetchClasses = async () => {
      if (!schoolId) {
        setError('School ID not found. Please log in again.');
        return;
      }

      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`/api/classes?schoolId=${schoolId}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (!response.ok) {
          throw new Error('Failed to fetch classes');
        }

        const data = await response.json();
        const classesArray = Array.isArray(data) ? data : [];
        setClasses(classesArray);
      } catch (err) {
        setError('Failed to load classes: ' + err.message);
      }
    };

    fetchClasses();
  }, [schoolId]);

  // Fetch subjects when class changes
  useEffect(() => {
    const fetchSubjects = async () => {
      if (!filters.class || !schoolId) return;
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`/api/subjects?schoolId=${schoolId}&className=${filters.class}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        const data = await response.json();
        setAllSubjects(data || []);
      } catch (err) {
        console.error("Error fetching subjects:", err);
      }
    };
    fetchSubjects();
  }, [filters.class, schoolId]);

  // Fetch students when filters change
  useEffect(() => {
    if (filters.class && filters.section) {
      fetchStudents();
      // Show popup when both class and section are selected
      setShowExamPopup(true);
    }
  }, [filters.class, filters.section]);

  const fetchStudents = async () => {
    if (!schoolId) return;

    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/students?class=${filters.class}&section=${filters.section}&schoolId=${schoolId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch students');
      }

      const data = await response.json();

      // Map API data to component structure
      const mappedStudents = data.map(student => ({
        id: student._id,
        admissionNo: student.basic.admissionNo,
        rollNo: student.basic.rollNo || '',
        name: student.basic.name || `${student.basic.firstName} ${student.basic.lastName || ''}`.trim(),
        father: student.parents?.father?.name || student.guardians?.father?.name || '',
        dob: student.basic.dob ? new Date(student.basic.dob).toLocaleDateString('en-GB') : '',
        mobile: student.basic.mobile || '',
        selected: false
      }));

      setStudents(mappedStudents);
    } catch (err) {
      setError('Failed to load students: ' + err.message);
      setStudents([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (field, value) => {
    setFilters({ ...filters, [field]: value });
  };

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });

    const sortedStudents = [...students].sort((a, b) => {
      const aValue = a[key] || '';
      const bValue = b[key] || '';

      if (aValue < bValue) return direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return direction === 'asc' ? 1 : -1;
      return 0;
    });
    setStudents(sortedStudents);
  };

  const handleSelectAll = () => {
    const newSelectAll = !selectAll;
    setSelectAll(newSelectAll);
    setStudents(students.map(s => ({ ...s, selected: newSelectAll })));
  };

  const handleSelectStudent = (id) => {
    const updatedStudents = students.map(s =>
      s.id === id ? { ...s, selected: !s.selected } : s
    );
    setStudents(updatedStudents);

    const allSelected = updatedStudents.every(s => s.selected);
    setSelectAll(allSelected);
  };

  const handleGenerate = () => {
    const selected = students.filter(s => s.selected);
    if (selected.length === 0) {
      alert('Please select at least one student');
      return;
    }
    setPrintView({
      students: selected,
      filters
    });
  };

  const closePrintView = () => {
    setPrintView(null);
  };

  // ─────────────────────────────────────────────
  // Single admit card renderer (used in preview mode)
  // ─────────────────────────────────────────────
  const renderAdmitCard = (student, index) => (
    <div className="certificate-page121">
      {/* Print header - visible only on screen */}
      <div className="print-header121 no-print121">
        <button className="close-print121" onClick={closePrintView}>✕</button>
        <div className="print-actions121">
          <button
            className="print-btn121"
            onClick={() => window.print()}
          >
            <AiOutlinePrinter /> Print ({printView.students.length} cards)
          </button>
          <button className="cancel-btn121" onClick={closePrintView}>Cancel</button>
        </div>
      </div>

      {/* Batch number - visible only on screen */}
      <div className="batch-cert-number121 no-print121">
        Admit Card {index + 1} of {printView.students.length}
      </div>

      {/* Your original admit card content */}
      <div className="admit-card-print">
        <div className="admit-card-border">
          <div className="admit-card-header">
            <div className="school-logo">
              {schoolInfo?.logo ? (
                <img src={schoolInfo.logo} alt="Logo" style={{ width: '60px', height: '60px', objectFit: 'contain' }} />
              ) : (
                <div className="logo-box">
                  <span style={{ fontSize: '32px' }}>🎓</span>
                </div>
              )}
            </div>
            <div className="school-info">
              <h2>{schoolInfo?.schoolName || 'MITTSURE - MITTSURE TECHNOLOGY LLP'}</h2>
              <p>
                {schoolInfo?.address?.line1 || ''} {schoolInfo?.address?.line2 || ''}
                {schoolInfo?.address?.district ? `, ${schoolInfo.address.district}` : ''}
                {schoolInfo?.address?.state ? `, ${schoolInfo.address.state}` : ''}
                {schoolInfo?.address?.pincode ? ` - ${schoolInfo.address.pincode}` : ''}
              </p>
              <p>
                Email - {schoolInfo?.email || ''} | Phone - {schoolInfo?.phone || ''}
                {schoolInfo?.affiliationNo ? ` | AFFILIATION NO. : ${schoolInfo.affiliationNo}` : ''}
              </p>
            </div>
          </div>

          <div className="examination-title">
            <h3 style={{ textTransform: 'uppercase' }}>{filters.exam || 'Examination'}</h3>
            <p>Session - {schoolInfo?.academicSession || '2025-26'}</p>
            <h4>Admit Card</h4>
          </div>

          <div className="student-details-container">
            <table className="details-table">
              <tbody>
                <tr>
                  <td className="detail-label">Admission No :</td>
                  <td className="detail-value">{student.admissionNo}</td>
                  <td className="detail-label">Roll No :</td>
                  <td className="detail-value">{student.rollNo}</td>
                  <td rowSpan="4" className="photo-cell">
                    <div className="photo-placeholder">
                      <div className="no-image-icon">👤</div>
                      <p>NO IMAGE<br />AVAILABLE</p>
                    </div>
                  </td>
                </tr>
                <tr>
                  <td className="detail-label">Student's Name :</td>
                  <td className="detail-value">{student.name}</td>
                  <td className="detail-label">D.O.B :</td>
                  <td className="detail-value">{student.dob}</td>
                </tr>
                <tr>
                  <td className="detail-label">Father's Name :</td>
                  <td className="detail-value">{student.father}</td>
                  <td className="detail-label">Mobile No :</td>
                  <td className="detail-value">{student.mobile}</td>
                </tr>
                <tr>
                  <td className="detail-label">Class - Section :</td>
                  <td className="detail-value" colSpan="3">{filters.class} - {filters.section}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="exam-schedule">
            <table className="schedule-table">
              <thead>
                <tr>
                  <th>S.No.</th>
                  <th>Date</th>
                  <th>Day</th>
                  <th>{mode === 'Academics' ? 'Subject' : 'Sport Name'}</th>
                  <th>Invigilator's Sign</th>
                </tr>
              </thead>
              <tbody>
                {examDetails.filter(d => d.subject || d.date).length > 0 ? (
                  examDetails.filter(d => d.subject || d.date).map((detail, idx) => (
                    <tr key={idx}>
                      <td>{idx + 1}</td>
                      <td>{detail.date ? new Date(detail.date).toLocaleDateString('en-GB') : ''}</td>
                      <td>{detail.date ? new Date(detail.date).toLocaleDateString('en-GB', { weekday: 'long' }) : ''}</td>
                      <td>{detail.subject}</td>
                      <td></td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="no-data">No Data Found!</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="signature-section">
            <table className="signature-table">
              <tbody>
                <tr>
                  <td className="signature-cell">
                    <div className="signature-area"></div>
                  </td>
                  <td className="signature-cell">
                    <div className="signature-area">
                      <div className="signature-img">Signature</div>
                    </div>
                  </td>
                </tr>
                <tr>
                  <td className="signature-label">Class Teacher's Signature</td>
                  <td className="signature-label">Principal's Signature</td>
                </tr>
                <tr>
                  <td colSpan="2" className="note-cell">Note (Current_balance)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );

  const handleExamDetailChange = (index, field, value) => {
    const updated = [...examDetails];
    updated[index][field] = value;
    setExamDetails(updated);
  };

  // ─────────────────────────────────────────────
  // Render logic
  // ─────────────────────────────────────────────
  if (printView) {
    return (
      <div className="print-container121">
        <div className="certificates-batch121">
          {printView.students.map((student, index) => (
            <React.Fragment key={student.id}>
              {renderAdmitCard(student, index)}
            </React.Fragment>
          ))}
        </div>
      </div>
    );
  }

  // Original screen view (unchanged)
  return (
    <div className="admit-card-container">
      <div className="no-print">
        <div className="header">
          <div className="logo-title">
            <FaBook size="1.5em" />
            <h1>Admit Card</h1>
          </div>
          <div className="breadcrumb">
            <PiNotepadThin size="1.5em" />
            <span className="separator">/</span>
            <span>Admit Card</span>
          </div>
        </div>

        <div className="criteria-section">
          <MdOutlineSearch size="1.5em" />
          <div className="filter-row">
            <div className="filter-group">
              <label>Select Mode</label>
              <div className="radio-group">
                <label>
                  <input
                    type="radio"
                    value="Academics"
                    checked={mode === 'Academics'}
                    onChange={(e) => setMode(e.target.value)}
                  /> Academics
                </label>
                <label>
                  <input
                    type="radio"
                    value="Sports"
                    checked={mode === 'Sports'}
                    onChange={(e) => setMode(e.target.value)}
                  /> Sports
                </label>
              </div>
            </div>
            <div className="filter-group">
              <label>Exam Name<span className="required">*</span></label>
              <input
                type="text"
                value={filters.exam}
                onChange={(e) => handleFilterChange('exam', e.target.value)}
                placeholder="Enter Exam Name"
              />
            </div>
            <div className="filter-group">
              <label>Class<span className="required">*</span></label>
              <select value={filters.class} onChange={(e) => handleFilterChange('class', e.target.value)}>
                <option value="">Select Class</option>
                {classes.map(cls => (
                  <option key={cls._id} value={cls.baseName}>{cls.baseName}</option>
                ))}
              </select>
            </div>
            <div className="filter-group">
              <label>Section<span className="required">*</span></label>
              <select value={filters.section} onChange={(e) => handleFilterChange('section', e.target.value)}>
                <option value="">Select Section</option>
                {classes.find(c => c.baseName === filters.class)?.sections.map(sec => (
                  <option key={sec} value={sec}>{sec}</option>
                )) || (
                    ['A', 'B', 'C', 'D'].map(sec => <option key={sec} value={sec}>{sec}</option>)
                  )}
              </select>
            </div>
          </div>
          <div className="search-btn-container">
            <button className="search-btn" onClick={fetchStudents} disabled={loading}>
              <MdOutlineSearch /> {loading ? 'Loading...' : 'Search'}
            </button>
            <button
              className="search-btn"
              style={{ marginLeft: '10px', backgroundColor: '#3498db' }}
              onClick={() => setShowExamPopup(true)}
            >
              Set Exam Details
            </button>
          </div>
        </div>

        {/* Exam Details Popup */}
        {showExamPopup && (
          <div className="modal-overlay">
            <div className="modal-content" style={{ maxWidth: '800px' }}>
              <div className="modal-header">
                <h2>Enter Exam Details</h2>
                <button className="close-btn" onClick={() => setShowExamPopup(false)}>✕</button>
              </div>
              <div className="modal-body">
                <table className="schedule-entry-table">
                  <thead>
                    <tr>
                      <th>S.No.</th>
                      <th>{mode === 'Academics' ? 'Subject*' : 'Sport Name*'}</th>
                      <th>Date*</th>
                      <th>Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {examDetails.map((detail, idx) => (
                      <tr key={idx}>
                        <td>{idx + 1}</td>
                        <td>
                          {mode === 'Academics' ? (
                            <select
                              value={detail.subject}
                              onChange={(e) => handleExamDetailChange(idx, 'subject', e.target.value)}
                            >
                              <option value="">Select</option>
                              {allSubjects.map(sub => <option key={sub._id} value={sub.name}>{sub.name}</option>)}
                            </select>
                          ) : (
                            <input
                              type="text"
                              value={detail.subject}
                              onChange={(e) => handleExamDetailChange(idx, 'subject', e.target.value)}
                              placeholder="Sport Name"
                            />
                          )}
                        </td>
                        <td>
                          <input
                            type="date"
                            value={detail.date}
                            onChange={(e) => handleExamDetailChange(idx, 'date', e.target.value)}
                          />
                        </td>
                        <td>
                          <input
                            type="text"
                            value={detail.time}
                            onChange={(e) => handleExamDetailChange(idx, 'time', e.target.value)}
                            placeholder="e.g. 9:00 AM"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="modal-actions">
                  <button className="print-btn" onClick={() => setShowExamPopup(false)}>Save Details</button>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="list-section">
          <div className="list-header">
            <h3><LuNotepadText size="1.5em" />Admit card List</h3>
            <div className="list-controls">
              <span>Show Sections</span>
              <select className="section-dropdown">
                <option>{students.filter(s => s.selected).length} of {students.length} selected</option>
              </select>
              <button className="generate-btn" onClick={handleGenerate} disabled={loading}>Generate</button>
            </div>
          </div>

          <div className="toolbar">
            <div className="toolbar-buttons">
              {/* commented buttons remain unchanged */}
            </div>
            <div className="show-entries">
              <label>Show</label>
              <select value={entriesPerPage} onChange={(e) => setEntriesPerPage(Number(e.target.value))}>
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
              <label>entries</label>
            </div>
            <div className="search-box">
              <label>Search:</label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search..."
              />
            </div>
          </div>

          <table className="student-table">
            <thead>
              <tr>
                <th>
                  <input
                    type="checkbox"
                    checked={selectAll}
                    onChange={handleSelectAll}
                  />
                </th>
                <th onClick={() => handleSort('admissionNo')}>
                  ADMISSION NO. <span className="sort-icon">⇅</span>
                </th>
                <th onClick={() => handleSort('rollNo')}>
                  ROLL NUMBER <span className="sort-icon">⇅</span>
                </th>
                <th onClick={() => handleSort('name')}>
                  STUDENT <span className="sort-icon">⇅</span>
                </th>
                <th onClick={() => handleSort('father')}>
                  FATHER <span className="sort-icon">⇅</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {students.filter(student =>
                student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                student.admissionNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
                student.father.toLowerCase().includes(searchTerm.toLowerCase())
              ).map((student) => (
                <tr key={student.id} className={student.selected ? 'selected-row' : ''}>
                  <td>
                    <input
                      type="checkbox"
                      checked={student.selected}
                      onChange={() => handleSelectStudent(student.id)}
                    />
                  </td>
                  <td>{student.admissionNo}</td>
                  <td>{student.rollNo}</td>
                  <td className="student-name">{student.name}</td>
                  <td>{student.father}</td>
                </tr>
              ))}
              {students.length === 0 && (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '20px', color: '#999' }}>
                    No matching records found
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {error && <div className="error-message" style={{ color: 'red', padding: '10px' }}>{error}</div>}
          <div className="table-info">
            <span>Showing {students.length} of {students.length} entries</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdmitCard;