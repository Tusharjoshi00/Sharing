import React, { useState, useEffect, useMemo } from "react";
import "./DeleteExamPerformance.css";
import api from '../../../services/api';
import { toast } from 'react-toastify';

const DeleteExamPerformance = () => {
  const [classes, setClasses] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [schoolId, setSchoolId] = useState("");

  const [selectedClass, setSelectedClass] = useState("Select");
  const [selectedSection, setSelectedSection] = useState("Select");
  const [selectedSemester, setSelectedSemester] = useState("");
  const [selectedSubjectType, setSelectedSubjectType] = useState("");
  const [selectedExam, setSelectedExam] = useState("");
  const [availableExams, setAvailableExams] = useState([]);

  const [searchResults, setSearchResults] = useState([]);
  const [selectedSubjects, setSelectedSubjects] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [selectedPerformanceIds, setSelectedPerformanceIds] = useState(new Set());

  const subjectTypes = [
    "Scholastic",
    "Co-Scholastic",
    "Other Subjects",
    "Additional Subjects"
  ];

  // Get schoolId
  useEffect(() => {
    const sid = sessionStorage.getItem('schoolId') || localStorage.getItem('schoolId');
    if (sid) {
      setSchoolId(sid);
    } else {
      toast.error("School ID not found. Please login again.");
    }
  }, []);

  // Load classes
  useEffect(() => {
    if (!schoolId) return;

    api.get(`/api/classes?schoolId=${schoolId}`)
      .then(res => setClasses(res.data || []))
      .catch(() => toast.error("Failed to load classes"));
  }, [schoolId]);

  // Load semesters when class is selected
  useEffect(() => {
    if (!schoolId || selectedClass === "Select") {
      setSemesters([]);
      setSelectedSemester("");
      return;
    }

    const fetchSemesters = async () => {
      try {
        const url = `/api/semesters?schoolId=${schoolId}&className=${encodeURIComponent(selectedClass)}`;
        const res = await api.get(url);

        if (res.data?.success) {
          setSemesters(res.data.data || []);
        } else {
          setSemesters([]);
        }
      } catch (err) {
        console.error("Failed to load semesters:", err);
        toast.error("Could not load semesters");
        setSemesters([]);
      }
    };

    fetchSemesters();
  }, [schoolId, selectedClass]);

  // Derive sections from selected class
  const sectionList = useMemo(() => {
    if (selectedClass === "Select") return ["Select"];

    const cls = classes.find(
      c => c.baseName === selectedClass || c.name === selectedClass || c._id === selectedClass
    );
    return ["Select", ...(cls?.sections || [])];
  }, [selectedClass, classes]);

  // Fetch available exams — only when class + semester + subject type are selected
  useEffect(() => {
    // Reset when critical filters are missing
    if (selectedClass === "Select" || !selectedSemester || !selectedSubjectType) {
      setAvailableExams([]);
      setSelectedExam("");
      return;
    }

    const fetchAvailableExams = async () => {
      try {
        const params = {
          schoolId,
          className: selectedClass,
          semesterName: selectedSemester,
          areaType: selectedSubjectType,
          // section is optional — only send if explicitly selected
          ...(selectedSection !== "Select" && { section: selectedSection }),
        };

        const res = await api.get('/api/exams/filter', { params });

        if (res.data?.exams && Array.isArray(res.data.exams)) {
          const uniqueExamNames = [...new Set(
            res.data.exams
              .map(ex => {
                const name = ex.name?.trim() || ex.examName?.trim() || "";
                if (name) return name;
                // Fallback for nameless exams
                return ex.semesterName ? `${ex.semesterName} Exam` : "Unnamed Exam";
              })
              .filter(name => name.length > 0)
          )].sort();

          setAvailableExams(uniqueExamNames);

          if (uniqueExamNames.length === 0) {
            toast.info("No exams found for the selected class, term and subject type");
            setSelectedExam("");
          } else if (uniqueExamNames.length === 1) {
            setSelectedExam(uniqueExamNames[0]);
          }
        } else {
          setAvailableExams([]);
          setSelectedExam("");
        }
      } catch (err) {
        console.error("Error loading exams:", err);
        toast.error("Failed to load available exams");
        setAvailableExams([]);
        setSelectedExam("");
      }
    };

    fetchAvailableExams();
  }, [
    schoolId,
    selectedClass,
    selectedSection,
    selectedSemester,
    selectedSubjectType
  ]);

  const handleSearch = async () => {
    if (
      selectedClass === "Select" ||
      selectedSection === "Select" ||
      !selectedSemester ||
      !selectedSubjectType ||
      !selectedExam
    ) {
      toast.warn("Please select all required fields");
      return;
    }

    setIsSearching(true);
    setSearchResults([]);
    setSelectedSubjects([]);

    try {
      const res = await api.get('/api/performance/delete-search', {
        params: {
          schoolId,
          class: selectedClass,
          section: selectedSection !== "Select" ? selectedSection : undefined,
          term: selectedSemester,
          examName: selectedExam,
          subjectArea: selectedSubjectType,
        }
      });

      if (res.data?.success) {
        setSearchResults(res.data.data || []);
        if (res.data.data?.length === 0) {
          toast.info("No matching performance records found");
        }
      } else {
        toast.error(res.data?.message || "Search failed");
      }
    } catch (err) {
      toast.error("Error fetching performance records");
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedPerformanceIds(new Set(searchResults.map(r => r._id)));
    } else {
      setSelectedPerformanceIds(new Set());
    }
  };

  const handleSelectPerformance = (id, checked) => {
    const newSet = new Set(selectedPerformanceIds);
    if (checked) {
      newSet.add(id);
    } else {
      newSet.delete(id);
    }
    setSelectedPerformanceIds(newSet);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this performance record? This action cannot be undone.')) {
      return;
    }

    setIsDeleting(true);
    try {
      const res = await api.delete(`/api/performance/${id}`, {
        data: { schoolId }
      });
      if (res.data?.success) {
        toast.success('Performance record deleted successfully');
        setSearchResults(prev => prev.filter(r => r._id !== id));
        setSelectedPerformanceIds(prev => {
          const newSet = new Set(prev);
          newSet.delete(id);
          return newSet;
        });
      } else {
        toast.error(res.data?.message || 'Failed to delete record');
      }
    } catch (err) {
      console.error('Delete error:', err);
      toast.error('Error deleting performance record');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedPerformanceIds.size === 0) {
      toast.warn('Please select records to delete');
      return;
    }

    if (!window.confirm(`Are you sure you want to delete ${selectedPerformanceIds.size} performance record(s)? This action cannot be undone.`)) {
      return;
    }

    setIsDeleting(true);
    try {
      const res = await api.delete('/api/performance/bulk-delete', {
        data: {
          ids: Array.from(selectedPerformanceIds),
          schoolId
        }
      });

      if (res.data?.success) {
        toast.success(`Successfully deleted ${res.data.deletedCount} performance record(s)`);
        setSearchResults(prev => prev.filter(r => !selectedPerformanceIds.has(r._id)));
        setSelectedPerformanceIds(new Set());
      } else {
        toast.error(res.data?.message || 'Bulk delete failed');
      }
    } catch (err) {
      console.error('Bulk delete error:', err);
      toast.error('Error during bulk delete');
    } finally {
      setIsDeleting(false);
    }
  };

  // ────────────────────────────────────────────────
  //                  RENDER
  // ────────────────────────────────────────────────

  return (
    <div className="semCm__container">
      <h2 className="semCm__title">Delete Exam Performance</h2>

      <div className="semCm__card">
        <div className="semCm__cardHeader">Quick Delete Student Performance</div>

        <div className="delete-exam__form">
          <div className="form-row">
            <div className="form-group">
              <label className="form-label required">Select Class *</label>
              <select
                value={selectedClass}
                onChange={e => {
                  setSelectedClass(e.target.value);
                  setSelectedSection("Select");
                  setSelectedSemester("");
                  setSelectedSubjectType("");
                  setSelectedExam("");
                }}
                className="form-input"
                disabled={isSearching || isDeleting}
              >
                <option value="Select">Select Class</option>
                {classes.map(cls => (
                  <option key={cls._id} value={cls.baseName}>
                    {cls.baseName}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Select Section</label>
              <select
                value={selectedSection}
                onChange={e => {
                  setSelectedSection(e.target.value);
                  setSelectedExam(""); // reset exam when section changes
                }}
                className="form-input"
                disabled={isSearching || isDeleting || selectedClass === "Select"}
              >
                {sectionList.map(sec => (
                  <option key={sec} value={sec}>
                    {sec === "Select" ? "All Sections" : sec}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label required">Select Semester *</label>
              <select
                value={selectedSemester}
                onChange={e => {
                  setSelectedSemester(e.target.value);
                  setSelectedExam("");
                }}
                className="form-input"
                disabled={isSearching || isDeleting || selectedClass === "Select"}
              >
                <option value="">-- Select Semester --</option>
                {semesters.map(s => (
                  <option key={s._id || s.term} value={s.term}>
                    {s.term} {s.weightage ? `(${s.weightage}%)` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label required">Select Subject Type *</label>
              <select
                value={selectedSubjectType}
                onChange={e => {
                  setSelectedSubjectType(e.target.value);
                  setSelectedExam("");
                }}
                className="form-input"
                disabled={isSearching || isDeleting || selectedClass === "Select"}
              >
                <option value="">-- Select Subject Type --</option>
                {subjectTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group full-width">
              <label className="form-label required">Select Exam *</label>
              <select
                value={selectedExam}
                onChange={e => setSelectedExam(e.target.value)}
                className="form-input"
                disabled={isSearching || isDeleting || availableExams.length === 0}
              >
                <option value="">
                  {availableExams.length === 0
                    ? "-- No exams found — check filters above --"
                    : "-- Select Exam --"}
                </option>
                {availableExams.map(name => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="search-button-wrapper">
            <button
              className="search-btn"
              onClick={handleSearch}
              disabled={
                isSearching ||
                isDeleting ||
                selectedClass === "Select" ||
                !selectedSemester ||
                !selectedSubjectType ||
                !selectedExam
              }
            >
              {isSearching ? "Searching..." : "Search"}
            </button>
          </div>
        </div>

        {searchResults.length > 0 && (
          <div className="results-section">
            <div className="results-header">
              <h3>Found {searchResults.length} Performance Record(s)</h3>
              <div className="bulk-actions">
                <label className="select-all-label">
                  <input
                    type="checkbox"
                    checked={selectedPerformanceIds.size === searchResults.length && searchResults.length > 0}
                    onChange={(e) => handleSelectAll(e.target.checked)}
                    disabled={isDeleting}
                  />
                  Select All
                </label>
                <button
                  className="bulk-delete-btn"
                  onClick={handleBulkDelete}
                  disabled={selectedPerformanceIds.size === 0 || isDeleting}
                >
                  {isDeleting ? "Deleting..." : `Delete Selected (${selectedPerformanceIds.size})`}
                </button>
              </div>
            </div>

            <div className="table-container">
              <table className="performance-table">
                <thead>
                  <tr>
                    <th>Select</th>
                    <th>Subject</th>
                    <th>Exam Name</th>
                    <th>Term</th>
                    <th>Subject Area</th>
                    <th>Students</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {searchResults.map((record) => (
                    <tr key={record._id}>
                      <td>
                        <input
                          type="checkbox"
                          checked={selectedPerformanceIds.has(record._id)}
                          onChange={(e) => handleSelectPerformance(record._id, e.target.checked)}
                          disabled={isDeleting}
                        />
                      </td>
                      <td>{record.subject}</td>
                      <td>{record.examName}</td>
                      <td>{record.term}</td>
                      <td>{record.subjectArea}</td>
                      <td>{record.studentCount || 0}</td>
                      <td>{new Date(record.createdAt).toLocaleDateString()}</td>
                      <td>
                        <button
                          className="delete-icon-btn"
                          onClick={() => handleDelete(record._id)}
                          disabled={isDeleting}
                        >
                          🗑️
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {searchResults.length === 0 && !isSearching && (
          <div className="no-results-placeholder">
            <p>No performance records found. Use the search form above to find records to delete.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DeleteExamPerformance;