import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { api } from "../../../services/api";
import { Search, Printer, FileText, Eye, CheckSquare, Square } from "lucide-react";
import "./BulkMarkSheet.css";
import { useNavigate } from "react-router-dom";

const BulkMarkSheet = () => {
  const navigate = useNavigate();
  const [classList, setClassList] = useState([]);
  const [sectionList, setSectionList] = useState([]);
  const [formData, setFormData] = useState({
    classLevel: "",
    section: "",
  });
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [declarationStatus, setDeclarationStatus] = useState({}); // studentId -> boolean

  // Popup states
  const [showConfigPopup, setShowConfigPopup] = useState(false);
  const [examConfigData, setExamConfigData] = useState({
    terms: [],
    exams: [],
    areas: ["Scholastic", "Co-Scholastic", "Other Subjects", "Additional Subjects"] // Static for now as per StudentResult
  });
  const [selectedConfig, setSelectedConfig] = useState({
    terms: [],
    exams: [],
    areas: []
  });

  const schoolId = sessionStorage.getItem("schoolId") || localStorage.getItem("schoolId");

  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const res = await api.get(`/api/classes?schoolId=${schoolId}`);
        const classesArray = Array.isArray(res.data) ? res.data : [];
        setClassList(classesArray);
      } catch (error) {
        toast.error("Failed to fetch classes");
      }
    };
    if (schoolId) fetchClasses();
  }, [schoolId]);

  const handleClassChange = (e) => {
    const className = e.target.value;
    setFormData({ ...formData, classLevel: className, section: "" });
    const selectedClass = classList.find((c) => c.baseName === className);
    setSectionList(selectedClass?.sections || []);

    // Reset config
    setExamConfigData(prev => ({ ...prev, terms: [], exams: [] }));
    setSelectedConfig({ terms: [], exams: [], areas: [] });
  };

  // Fetch Terms and Exams when class is selected
  useEffect(() => {
    if (formData.classLevel && schoolId) {
      const fetchData = async () => {
        try {
          // Fetch Terms (Semesters)
          const semRes = await api.get(`/api/semesters?schoolId=${schoolId}&className=${encodeURIComponent(formData.classLevel)}`);
          const terms = semRes.data?.data || semRes.data || [];

          // Fetch All Exams for the class
          const examRes = await api.get(`/api/exams/filter?schoolId=${schoolId}&className=${encodeURIComponent(formData.classLevel)}`);
          const allExams = examRes.data?.exams || [];

          setExamConfigData(prev => ({
            ...prev,
            terms: terms.map(t => t.term),
            exams: allExams, // Store full exam objects to filter by semester later
            areas: ["Scholastic", "Co-Scholastic", "Other Subjects", "Additional Subjects"]
          }));
        } catch (error) {
          console.error("Error fetching config data", error);
        }
      };

      fetchData();
    }
  }, [formData.classLevel, schoolId]);

  // Open Popup
  const handleSearchClick = () => {
    if (!formData.classLevel || !formData.section) {
      toast.warn("Please select class and section");
      return;
    }
    // Open popup
    setShowConfigPopup(true);
  };

  // When Terms selection changes, filter Exams
  // When Exams selection changes, filter Areas (optional, but requested "same for subject area") - usually areas are constant though.
  const handleConfigChange = (type, value) => {
    setSelectedConfig(prev => {
      const list = prev[type];
      let newList;
      if (list.includes(value)) {
        newList = list.filter(item => item !== value);
      } else {
        newList = [...list, value];
      }

      // If changing terms, reset exams selection that belong to unselected terms? 
      // Or just filter displayed list. Let's filter displayed list.
      // But we should clear selected exams if their term is removed to avoid confusion? 
      // Usually better to keep selection unless explicitly cleared, but UI will hide them. 
      return { ...prev, [type]: newList };
    });
  };

  // Helper to get filtered exams based on selected terms AND areas
  const getFilteredExams = () => {
    // Start with all exams
    let filtered = examConfigData.exams;

    // Filter by Terms first
    if (selectedConfig.terms.length > 0) {
      filtered = filtered.filter(exam =>
        selectedConfig.terms.includes(exam.semesterName) || selectedConfig.terms.includes(exam.term)
      );
    } else {
      // If no terms selected, show nothing? Or show all?
      // User says "Term -> Area -> Exam", so Term is required first.
      return [];
    }

    // Filter by Areas if any are selected
    if (selectedConfig.areas.length > 0) {
      filtered = filtered.filter(exam =>
        selectedConfig.areas.includes(exam.areaType) || selectedConfig.areas.includes(exam.subjectType)
      );
    }

    // Return unique exam names
    return [...new Set(filtered.map(e => e.examName || e.name).filter(Boolean))];
  };

  const filteredExamsList = getFilteredExams();

  // Actual Search Triggered by Popup "Generate"
  const handleGenerateValues = async () => {
    setShowConfigPopup(false);
    fetchStudents();
  };

  const fetchStudents = async () => {
    if (!formData.classLevel || !formData.section) return;

    try {
      setLoading(true);
      const res = await api.get("/api/students/by-class-section", {
        params: {
          schoolId,
          className: formData.classLevel,
          section: formData.section,
        },
      });

      const studentList = res.data || [];
      setStudents(studentList);
      setSelectedStudents([]);
    } catch (error) {
      toast.error("Error fetching students");
    } finally {
      setLoading(false);
    }
  };

  const toggleSelectAll = () => {
    if (selectedStudents.length === students.length) {
      setSelectedStudents([]);
    } else {
      setSelectedStudents(students.map((s) => s._id));
    }
  };

  const toggleSelectStudent = (id) => {
    if (selectedStudents.includes(id)) {
      setSelectedStudents(selectedStudents.filter((sid) => sid !== id));
    } else {
      setSelectedStudents([...selectedStudents, id]);
    }
  };

  const handlePreview = (studentId) => {
    window.open(`/marksheet/${studentId}`, "_blank");
  };

  const handleBulkPrint = () => {
    if (selectedStudents.length === 0) {
      toast.warn("Please select at least one student");
      return;
    }
    sessionStorage.setItem("bulkPrintIds", JSON.stringify(selectedStudents));
    sessionStorage.setItem("bulkPrintConfig", JSON.stringify(selectedConfig)); // Save config
    window.open("/bulk-print-marksheet", "_blank");
  };

  const handleBulkPDF = () => {
    if (selectedStudents.length === 0) {
      toast.warn("Please select at least one student");
      return;
    }
    sessionStorage.setItem("bulkPrintIds", JSON.stringify(selectedStudents));
    sessionStorage.setItem("bulkPrintConfig", JSON.stringify(selectedConfig)); // Save config
    window.open("/bulk-print-marksheet?action=download", "_blank");
  };

  return (
    <div className="bulk-marksheet-container">
      <div className="header-card">
        <h2 className="title">Bulk Marksheet Management</h2>
        <div className="filters-grid">
          <div className="filter-group">
            <label>Class</label>
            <select value={formData.classLevel} onChange={handleClassChange}>
              <option value="">Select Class</option>
              {classList.map((c) => (
                <option key={c._id} value={c.baseName}>{c.baseName}</option>
              ))}
            </select>
          </div>
          <div className="filter-group">
            <label>Section</label>
            <select
              value={formData.section}
              onChange={(e) => setFormData({ ...formData, section: e.target.value })}
            >
              <option value="">Select Section</option>
              {sectionList.map((s, i) => (
                <option key={i} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="filter-group search-btn-wrapper">
            <button className="search-btn" onClick={handleSearchClick} disabled={loading}>
              <Search size={18} /> {loading ? "Processing..." : "Search Students"}
            </button>
          </div>
        </div>
      </div>

      {students.length > 0 && (
        <div className="students-table-card">
          <div className="table-actions">
            <div className="selection-info">
              {selectedStudents.length} of {students.length} students selected
            </div>
            <div className="action-buttons">
              <button className="bulk-btn print" onClick={handleBulkPrint}>
                <Printer size={18} /> Print Selected
              </button>
              <button className="bulk-btn pdf" onClick={handleBulkPDF}>
                <FileText size={18} /> Export PDF
              </button>
            </div>
          </div>

          <div className="table-wrapper">
            <table className="bulk-table">
              <thead>
                <tr>
                  <th className="checkbox-col">
                    <button className="select-all-btn" onClick={toggleSelectAll}>
                      {selectedStudents.length === students.length ? <CheckSquare size={20} /> : <Square size={20} />}
                    </button>
                  </th>
                  <th>S.No</th>
                  <th>Admission No</th>
                  <th>Student Name</th>
                  <th>Father's Name</th>
                  <th className="actions-col">Action</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student, index) => (
                  <tr key={student._id}>
                    <td>
                      <button
                        className={`select-row-btn ${selectedStudents.includes(student._id) ? 'selected' : ''}`}
                        onClick={() => toggleSelectStudent(student._id)}
                      >
                        {selectedStudents.includes(student._id) ? <CheckSquare size={18} /> : <Square size={18} />}
                      </button>
                    </td>
                    <td>{index + 1}</td>
                    <td>{student.basic?.admissionNo}</td>
                    <td>{student.basic?.name || `${student.basic?.firstName} ${student.basic?.lastName}`}</td>
                    <td>{student.parents?.father?.name || student.guardians?.father?.name}</td>
                    <td>
                      <button className="preview-btn" onClick={() => handlePreview(student._id)}>
                        <Eye size={16} /> Preview
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {showConfigPopup && (
        <div className="popup-overlay">
          <div className="popup-content">
            <h3>Select Exams & Terms</h3>
            <div className="config-grid">

              <div className="config-column">
                <h4>Terms</h4>
                {examConfigData.terms.length > 0 ? (
                  examConfigData.terms.map(item => (
                    <label key={item} className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={selectedConfig.terms.includes(item)}
                        onChange={() => handleConfigChange('terms', item)}
                      />
                      {item}
                    </label>
                  ))
                ) : <p className="no-data">No terms found</p>}
              </div>

              <div className="config-column">
                <h4>Exams</h4>
                {selectedConfig.terms.length === 0 ? (
                  <p className="no-data">Select a Term first</p>
                ) : filteredExamsList.length > 0 ? (
                  filteredExamsList.map(item => (
                    <label key={item} className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={selectedConfig.exams.includes(item)}
                        onChange={() => handleConfigChange('exams', item)}
                      />
                      {item}
                    </label>
                  ))
                ) : <p className="no-data">No exams found for selected terms</p>}
              </div>

              <div className="config-column">
                <h4>Subject Area</h4>
                {examConfigData.areas.map(item => (
                  <label key={item} className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={selectedConfig.areas.includes(item)}
                      onChange={() => handleConfigChange('areas', item)}
                    />
                    {item}
                  </label>
                ))}
              </div>

            </div>

            <div className="popup-actions">
              <button className="btn-cancel" onClick={() => setShowConfigPopup(false)}>Cancel</button>
              <button className="btn-generate" onClick={handleGenerateValues}>Generate</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BulkMarkSheet;
