// StudentId.jsx
import React, { useState, useEffect } from 'react';
import './StudentId.css';
import { IoSearch, IoPrintOutline } from "react-icons/io5";
import { FaRegIdCard } from "react-icons/fa";
import api from '../../../services/api';

const StudentId = () => {
  const [showTable, setShowTable] = useState(false);
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [showPrintPreview, setShowPrintPreview] = useState(false);
  const [students, setStudents] = useState([]);

  const [classList, setClassList] = useState([]);
  const [sectionList, setSectionList] = useState([]);

  const [schoolInfo, setSchoolInfo] = useState({
    schoolName: 'School Name',
    address: 'School Address',
    logo: null
  });

  const [formData, setFormData] = useState({
    classId: '',
    section: '',
    template: 'format1'
  });

  // Fetch school information
  useEffect(() => {
    const schoolId = sessionStorage.getItem('schoolId') || localStorage.getItem('schoolId');
    if (!schoolId) return;
    
    api.get(`/api/schoolinfo?schoolId=${schoolId}`)
      .then(res => {
        if (res.data?.success && res.data?.data) {
          const data = res.data.data;
          const addressParts = [
            data.address?.line1,
            data.address?.district,
            data.address?.state,
          ].filter(Boolean);
          const fullAddress = addressParts.length > 0 ? addressParts.join(', ') : 'School Address';

          setSchoolInfo({
            schoolName: data.schoolName?.trim() || 'School Name',
            address: fullAddress,
            logo: data.schoolLogo ? `http://localhost:5000${data.schoolLogo}` : null
          });
        }
      })
      .catch(err => {
        console.error("Failed to load school information:", err);
      });
  }, []);

  // Load class list
  useEffect(() => {
    const schoolId = sessionStorage.getItem('schoolId') || localStorage.getItem('schoolId');
    if (!schoolId) return;
    
    api.get(`/api/classes?schoolId=${schoolId}`)
      .then(res => setClassList(res.data))
      .catch(err => console.error("CLASS FETCH ERROR:", err));
  }, []);

  const handleClassChange = (e) => {
    const selectedClassId = e.target.value;
    const selectedClass = classList.find(cls => cls._id === selectedClassId);

    setFormData(prev => ({
      ...prev,
      classId: selectedClass?.baseName || '',
      section: ""
    }));

    setSectionList(selectedClass?.sections || []);
  };

  const handleSearch = async () => {
    if (!formData.classId) {
      alert("Please select a class first");
      return;
    }

    try {
      const schoolId = sessionStorage.getItem('schoolId') || localStorage.getItem('schoolId');
      if (!schoolId) {
        alert("School ID not found. Please login again.");
        return;
      }

      const params = new URLSearchParams({
        schoolId: schoolId,
        class: formData.classId
      });

      if (formData.section) {
        params.append('section', formData.section);
      }

      const res = await api.get(`/api/students?${params.toString()}`);

      setStudents(res.data || []);
      setShowTable(true);
      setSelectedStudents([]);
    } catch (err) {
      console.error("STUDENT FETCH ERROR", err);
      alert("Could not load students. Check console for details.");
    }
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedStudents(students.map(s => s._id));
    } else {
      setSelectedStudents([]);
    }
  };

  const handleSelectStudent = (id) => {
    setSelectedStudents(prev =>
      prev.includes(id)
        ? prev.filter(i => i !== id)
        : [...prev, id]
    );
  };

  const selectedStudentData = students.filter(s => selectedStudents.includes(s._id));

  const formatDate = (isoString) => {
    if (!isoString) return "N/A";
    try {
      return new Date(isoString).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });
    } catch {
      return isoString.substring(0, 10);
    }
  };

  const getStudentAddress = (student) => {
    return student.basic?.current?.address || student.basic?.permanentAddress || '—';
  };

  return (
    <div className="student-id-container38">

      {!showPrintPreview ? (
        <>
          <header className="header38">
            <div className="header-left38">
              <FaRegIdCard />
              <h1>Student ID Card</h1>
            </div>
          </header>

          <div className="criteria-container38">
            <h2 className="section-title38"><IoSearch /> Select Criteria</h2>

            <div className="form-row38">
              <div className="form-group38">
                <label>Class</label>
                <select
                  value={classList.find(c => c.baseName === formData.classId)?._id || ''}
                  onChange={handleClassChange}
                >
                  <option value="">Select Class</option>
                  {classList.map(cls => (
                    <option key={cls._id} value={cls._id}>
                      {cls.baseName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group38">
                <label>Section</label>
                <select
                  value={formData.section}
                  onChange={e => setFormData({ ...formData, section: e.target.value })}
                  disabled={!sectionList.length}
                >
                  <option value="">Select Section</option>
                  {sectionList.map(sec => (
                    <option key={sec} value={sec}>{sec}</option>
                  ))}
                </select>
              </div>

              <div className="form-group38">
                <label>Template</label>
                <select
                  value={formData.template}
                  onChange={e => setFormData({ ...formData, template: e.target.value })}
                >
                  <option value="format1">Format 1 (Portrait)</option>
                  <option value="format2">Format 2 (Landscape)</option>
                </select>
              </div>
            </div>

            <div className="search-button-container38">
              <button className="search-btn38" onClick={handleSearch}>
                <IoSearch /> Search
              </button>
            </div>
          </div>

          {showTable && (
            <div className="table-container38">
              <div className="table-header38">
                <h2 className="section-title38"><FaRegIdCard /> Student List</h2>
                <button
                  className="generate-btn38"
                  onClick={() => setShowPrintPreview(true)}
                  disabled={selectedStudents.length === 0}
                >
                  Generate ({selectedStudents.length} selected)
                </button>
              </div>

              <table className="student-table38">
                <thead>
                  <tr>
                    <th><input type="checkbox" onChange={handleSelectAll} /></th>
                    <th>Admission No.</th>
                    <th>Student Name</th>
                    <th>Class/Section</th>
                    <th>Father Name</th>
                    <th>DOB</th>
                    <th>Gender</th>
                    <th>Address</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map(student => (
                    <tr key={student._id}>
                      <td>
                        <input
                          type="checkbox"
                          checked={selectedStudents.includes(student._id)}
                          onChange={() => handleSelectStudent(student._id)}
                        />
                      </td>
                      <td>{student.basic?.admissionNo || '—'}</td>
                      <td>{student.basic?.name || [student.basic?.firstName, student.basic?.lastName].filter(Boolean).join(' ') || '—'}</td>
                      <td>{[student.basic?.class, student.basic?.section].filter(Boolean).join(' - ') || '—'}</td>
                      <td>{student.guardians?.father?.name || '—'}</td>
                      <td>{formatDate(student.basic?.dob)}</td>
                      <td>{student.basic?.gender || '—'}</td>
                      <td>{getStudentAddress(student)}</td>
                    </tr>
                  ))}
                  {students.length === 0 && showTable && (
                    <tr>
                      <td colSpan={8} style={{ textAlign: 'center', padding: '30px' }}>
                        No students found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </>
      ) : (
        <div className="print-preview38">
          <div className="print-controls38 no-print38">
            <button onClick={() => setShowPrintPreview(false)}>← Back</button>
            <button onClick={() => window.print()}>
              <IoPrintOutline /> Print
            </button>
          </div>

          <div className="id-cards-wrapper38">
            {selectedStudentData.map(student => (
              <div
                className={`id-card38 ${formData.template === "format1" ? "format138" : "format238"}`}
                key={student._id}
              >

                {formData.template === "format1" ? (
                  // FORMAT 1 - Portrait
                  <>
                    <div className="card-header38">
                      {schoolInfo.logo ? (
                        <img
                          src={schoolInfo.logo}
                          alt="School Logo"
                          className="school-logo38"
                          onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.nextSibling.style.display = 'flex';
                          }}
                        />
                      ) : null}
                      <div className="logo-placeholder38" style={{ display: schoolInfo.logo ? 'none' : 'flex' }}>
                        LOGO
                      </div>

                      <h3>{schoolInfo.schoolName}</h3>
                      <p>{schoolInfo.address}</p>
                    </div>

                    <div className="card-body38">
                      <div className="photo-placeholder38">
                        {student.basic?.photo ? (
                          <img
                            src={`http://localhost:5000${student.basic.photo}`}
                            alt="Student"
                            onError={e => e.target.src = ''}
                          />
                        ) : (
                          "NO IMAGE"
                        )}
                      </div>

                      <div className="student-details38">
                        <p><strong>Student Name:</strong> {student.basic?.name || '—'}</p>
                        <p><strong>Admission No:</strong> {student.basic?.admissionNo || '—'}</p>
                        <p><strong>Father Name:</strong> {student.guardians?.father?.name || '—'}</p>
                        <p><strong>Class/Section:</strong> {student.basic?.class} ({student.basic?.section})</p>
                        <p><strong>DOB:</strong> {formatDate(student.basic?.dob)}</p>
                        <p><strong>Gender:</strong> {student.basic?.gender || '—'}</p>
                        <p><strong>Address:</strong> {getStudentAddress(student)}</p>
                      </div>
                      <div className="portrait-footer38">
      <div className="portrait-signature38">
        <div className="portrait-signature-line38"></div>
        <div className="portrait-signature-label38">Principal Signature</div>
      </div>
    </div>
                    </div>
                  </>
                ) : (
                  // FORMAT 2 - Landscape (same fields as portrait)
                  <div className="landscape-card38">
                    {/* Header */}
                    <div className="landscape-header-redesigned38">
                      <div className="school-logo-section38">
                        {schoolInfo.logo ? (
                          <img src={schoolInfo.logo} alt="School Logo" className="school-logo-redesigned38" />
                        ) : (
                          <div className="logo-placeholder-redesigned38">LOGO</div>
                        )}
                        <div className="school-name-redesigned38">{schoolInfo.schoolName}</div>
                      </div>
                      <div className="school-details-section38">
                        <div className="school-address38">{schoolInfo.address}</div>
                        <div className="school-contact38">Tel: [Phone] | Email: [Email]</div>
                        <div className="affiliation38">(Affiliation No: [No])</div>
                      </div>
                    </div>

                    {/* Content - same fields as portrait */}
                    <div className="landscape-content-redesigned38">
                      <div className="student-details-left38">
                        <div className="detail-row38">
                          <span className="label38">Student Name:</span>
                          <span>{student.basic?.name || '—'}</span>
                        </div>
                        <div className="detail-row38">
                          <span className="label38">Admission No:</span>
                          <span>{student.basic?.admissionNo || '—'}</span>
                        </div>
                        <div className="detail-row38">
                          <span className="label38">Father Name:</span>
                          <span>{student.guardians?.father?.name || '—'}</span>
                        </div>
                        <div className="detail-row38">
                          <span className="label38">Class/Section:</span>
                          <span>
                            {[student.basic?.class, student.basic?.section]
                              .filter(Boolean)
                              .join(' / ') || '—'}
                          </span>
                        </div>
                        <div className="detail-row38">
                          <span className="label38">DOB:</span>
                          <span>{formatDate(student.basic?.dob)}</span>
                        </div>
                        <div className="detail-row38">
                          <span className="label38">Gender:</span>
                          <span>{student.basic?.gender || '—'}</span>
                        </div>
                        <div className="detail-row38">
                          <span className="label38">Address:</span>
                          <span>{getStudentAddress(student)}</span>
                        </div>
                      </div>

                      {/* Photo on right */}
                      <div className="landscape-right-redesigned38">
                        <div className="photo-placeholder-landscape-redesigned38">
                          {student.basic?.photo ? (
                            <img
                              src={`http://localhost:5000${student.basic.photo}`}
                              alt="Student"
                              onError={e => e.target.src = ''}
                            />
                          ) : (
                            "NO IMAGE"
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Principal Signature - bottom right */}
                    <div className="landscape-footer-redesigned38">
                      <div className="signature-section38">
                        <div className="signature-line38"></div>
                        <div className="signature-label38">Principal Sign</div>
                      </div>
                    </div>
                  </div>
                )}

              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentId;