// src/components/StudentResult/StudentResult.jsx
import React, { useState, useEffect, useMemo } from 'react';
import './StudentResult.css';
import { api } from "../../../services/api";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const StudentResult = () => {
  const [schoolId, setSchoolId] = useState(sessionStorage.getItem("schoolId") || "");

  // Dropdown data fetched from backend
  const [classes, setClasses] = useState([]);
  const [sections, setSections] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [examTypes, setExamTypes] = useState([]);

  // Form state
  const [formData, setFormData] = useState({
    classLevel: "",
    section: "",
    term: "",
    subjectType: "",
    examType: "",
  });

  // UI states
  const [loadingClasses, setLoadingClasses] = useState(false);
  const [loadingSections, setLoadingSections] = useState(false);
  const [loadingSemesters, setLoadingSemesters] = useState(false);
  const [loadingExams, setLoadingExams] = useState(false);
  const [loadingStudents, setLoadingStudents] = useState(false);

  const [showList, setShowList] = useState(false);
  const [students, setStudents] = useState([]);
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [declarationStatus, setDeclarationStatus] = useState({}); // studentId -> boolean

  // ─────────────────────────────────────────────
  // Fetch schoolId once on mount
  // ─────────────────────────────────────────────
  useEffect(() => {
    const storedSchoolId = sessionStorage.getItem("schoolId");
    if (storedSchoolId) {
      setSchoolId(storedSchoolId);
    } else {
      toast.error("School ID not found. Please log in again.");
    }
  }, []);

  // ─────────────────────────────────────────────
  // Fetch all classes when schoolId is available
  // ─────────────────────────────────────────────
  useEffect(() => {
    if (!schoolId) return;

    const fetchClasses = async () => {
      setLoadingClasses(true);
      try {
        const response = await api.get(`/api/classes?schoolId=${schoolId}`);
        setClasses(response.data || []);
      } catch (error) {
        console.error("Error fetching classes:", error);
        toast.error("Failed to load classes");
      } finally {
        setLoadingClasses(false);
      }
    };

    fetchClasses();
  }, [schoolId]);

  // ─────────────────────────────────────────────
  // When class changes → fetch sections & semesters
  // ─────────────────────────────────────────────
  useEffect(() => {
    if (!schoolId || !formData.classLevel) {
      setSections([]);
      setSemesters([]);
      setExamTypes([]);
      return;
    }

    const fetchDependentData = async () => {
      setLoadingSections(true);
      setLoadingSemesters(true);

      try {
        // Fetch sections from class
        const classRes = await api.get(`/api/classes?schoolId=${schoolId}`);
        const foundClass = classRes.data?.find(
          (c) => String(c.baseName || c.name) === String(formData.classLevel)
        );
        setSections(foundClass?.sections || []);

        // Fetch semesters/terms for this class
        const semRes = await api.get(
          `/api/semesters?schoolId=${schoolId}&className=${encodeURIComponent(formData.classLevel)}`
        );
        setSemesters(semRes.data?.data || semRes.data || []);
      } catch (error) {
        console.error("Error fetching sections/semesters:", error);
        toast.error("Failed to load sections or terms");
      } finally {
        setLoadingSections(false);
        setLoadingSemesters(false);
      }
    };

    fetchDependentData();

    // Reset dependent fields
    setFormData((prev) => ({
      ...prev,
      section: "",
      term: "",
      examType: "",
    }));
  }, [formData.classLevel, schoolId]);

  // ─────────────────────────────────────────────
  // When class + term selected → fetch available exam types
  // ─────────────────────────────────────────────
  useEffect(() => {
    if (!schoolId || !formData.classLevel || !formData.term) {
      setExamTypes([]);
      return;
    }

    const fetchExamTypes = async () => {
      setLoadingExams(true);
      try {
        let url = `/api/exams/filter?schoolId=${schoolId}&className=${encodeURIComponent(
          formData.classLevel
        )}&semesterName=${encodeURIComponent(formData.term)}`;

        if (formData.subjectType) {
          url += `&areaType=${encodeURIComponent(formData.subjectType)}`;
        }

        // If your backend supports section filter, uncomment and use:
        // if (formData.section) url += `&section=${formData.section}`;

        const response = await api.get(url);
        const exams = response.data?.exams || [];

        // Get unique exam names/types
        const uniqueExamNames = [...new Set(
          exams
            .map((ex) => ex.examName || ex.name || "")
            .filter(Boolean)
        )];

        setExamTypes(uniqueExamNames);
      } catch (error) {
        console.error("Error fetching exam types:", error);
        toast.error("Failed to load available exam types");
      } finally {
        setLoadingExams(false);
      }
    };

    fetchExamTypes();

    // Reset exam type when term or subjectType changes
    setFormData((prev) => ({ ...prev, examType: "" }));
  }, [formData.classLevel, formData.term, formData.subjectType, schoolId]);

  // ─────────────────────────────────────────────
  // Form handlers
  // ─────────────────────────────────────────────
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSearch = async () => {
    // Basic validation
    if (!formData.classLevel || !formData.section) {
      toast.warn("Please select Class and Section");
      return;
    }

    setLoadingStudents(true);
    setShowList(false);
    setStudents([]);
    setSelectedStudents([]);

    try {
      const response = await api.get("/api/students/by-class-section", {
        params: {
          schoolId,                      // from sessionStorage
          className: formData.classLevel, // e.g. "Class 10"
          section: formData.section,      // e.g. "A"
          // Optional: you can send term / examType too if your backend supports filtering further
          // term: formData.term,
          // examType: formData.examType,
        },
      });

      const studentList = response.data || [];

      if (studentList.length === 0) {
        toast.info("No students found in this class-section");
      } else {
        // Map backend response to match your table's expected fields
        const formattedStudents = studentList.map((student, index) => {
          // Handle various student name field structures
          let studentName = "—";
          if (student.basic?.name) {
            studentName = student.basic.name;
          } else if (student.basic?.firstName || student.basic?.lastName) {
            const first = student.basic.firstName || '';
            const last = student.basic.lastName || '';
            studentName = `${first} ${last}`.trim() || "—";
          } else if (student.studentName) {
            studentName = student.studentName;
          } else if (student.name) {
            studentName = student.name;
          }

          // Handle father's name
          let fatherName = "—";
          if (student.parents?.father?.name) {
            fatherName = student.parents.father.name;
          } else if (student.guardians?.father?.name) {
            fatherName = student.guardians.father.name;
          } else if (student.fatherName) {
            fatherName = student.fatherName;
          }

          return {
            id: student._id,
            sno: index + 1,
            srno: student.basic?.admissionNo || student.admissionNo || "—",
            addNumber: student.basic?.admissionNo || student.admissionNo || "—",
            name: studentName,
            father: fatherName,
          };
        });

        setStudents(formattedStudents);
        setShowList(true);

        // Fetch declaration status for these students
        if (formData.term && formData.examType) {
          try {
            const statusRes = await api.post("/api/performance/check-declaration-status", {
              schoolId,
              className: formData.classLevel,
              section: formData.section,
              term: formData.term,
              examName: formData.examType,
              studentIds: studentList.map(s => s._id)
            });
            setDeclarationStatus(statusRes.data?.statusMap || {});
          } catch (err) {
            console.error("Error checking declaration status:", err);
          }
        }
      }
    } catch (error) {
      console.error("Error fetching students:", error);
      toast.error(error.response?.data?.message || "Failed to load students. Please try again.");
    } finally {
      setLoadingStudents(false);
    }
  };
  const handleCheckboxChange = (id) => {
    setSelectedStudents((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    setSelectedStudents(students.map((s) => s.id));
  };

  const handleUnselectAll = () => {
    setSelectedStudents([]);
  };

  const handleDeclareResult = async (confirmStatus) => {
    if (selectedStudents.length === 0) {
      toast.warn('Please select at least one student');
      return;
    }

    try {
      const payload = {
        schoolId,
        class: formData.classLevel,
        section: formData.section,
        term: formData.term,
        examName: formData.examType,
        subjectArea: formData.subjectType,
        studentIds: selectedStudents,
        status: confirmStatus
      };

      const response = await api.post('/api/performance/declare-result', payload);
      const { data } = response;

      if (data.success) {
        // Success for declared ones
        if (data.declaredCount > 0) {
          toast.success(`Result ${confirmStatus ? 'declared' : 'undeclared'} successfully for ${data.declaredCount} student(s)`);

          // Update local status map
          if (data.declared && Array.isArray(data.declared)) {
            setDeclarationStatus(prev => {
              const next = { ...prev };
              data.declared.forEach(item => {
                if (item.studentId) next[item.studentId] = confirmStatus;
              });
              return next;
            });
          }
        }

        // Show individual warnings for skipped students with specific reasons
        data.skipped.forEach(item => {
          let msg = item.reason;
          if (item.name !== 'Unknown') {
            msg += ` for ${item.name} (${item.admissionNo || item.studentId})`;
          }
          toast.warn(msg, { autoClose: 5500 });
        });

        setSelectedStudents([]);
      } else {
        toast.error(data.message || 'Operation failed');
      }
    } catch (err) {
      console.error(err);
      toast.error(
        err.response?.data?.message ||
        `Failed to ${confirmStatus ? 'declare' : 'undeclare'} results. Please try again.`
      );
    }
  };
  const allSelected = useMemo(
    () => selectedStudents.length === students.length && students.length > 0,
    [selectedStudents, students.length]
  );

  const someSelected = selectedStudents.length > 0;

  // ─────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────
  return (
    <div className="container92">
      <ToastContainer position="top-right" autoClose={4000} />

      <div className="card92">
        <div className="form-section92">
          <h2>Declare Result StudentWise</h2>

          <div className="fields-row92">
            <div className="form-group92">
              <label className="required92">Select Class</label>
              {loadingClasses ? (
                <p>Loading classes...</p>
              ) : (
                <select
                  name="classLevel"
                  value={formData.classLevel}
                  onChange={handleChange}
                  disabled={loadingClasses}
                >
                  <option value="">Select Here</option>
                  {classes.map((cls) => (
                    <option
                      key={cls._id || cls.baseName || cls.name}
                      value={cls.baseName || cls.name}
                    >
                      {cls.baseName || cls.name}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="form-group92">
              <label className="required92">Select Section</label>
              {loadingSections ? (
                <p>Loading sections...</p>
              ) : (
                <select
                  name="section"
                  value={formData.section}
                  onChange={handleChange}
                  disabled={loadingSections || !formData.classLevel}
                >
                  <option value="">Select Here</option>
                  {sections.map((sec) => (
                    <option key={sec} value={sec}>
                      {sec}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          <div className="fields-row92">
            <div className="form-group92">
              <label className="required92">Select Term</label>
              {loadingSemesters ? (
                <p>Loading terms...</p>
              ) : (
                <select
                  name="term"
                  value={formData.term}
                  onChange={handleChange}
                  disabled={loadingSemesters || !formData.classLevel}
                >
                  <option value="">Select Here</option>
                  {semesters.map((sem) => (
                    <option key={sem._id || sem.term} value={sem.term}>
                      {sem.term}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="form-group92">
              <label className="required92">Select Subject Type</label>
              <select
                name="subjectType"
                value={formData.subjectType}
                onChange={handleChange}
              >
                <option value="">Select Here</option>
                <option value="Scholastic">Scholastic</option>
                <option value="Co-Scholastic">Co-Scholastic</option>
                <option value="Other Subjects">Other Subjects</option>
                <option value="Additional Subjects">Additional Subjects</option>
              </select>
            </div>
          </div>

          <div className="form-group92 last-one92">
            <label className="required92">Select Exam type</label>
            {loadingExams ? (
              <p>Loading exams...</p>
            ) : examTypes.length === 0 && formData.term ? (
              <p>No exams created for this term</p>
            ) : (
              <select
                name="examType"
                value={formData.examType}
                onChange={handleChange}
                disabled={loadingExams || !formData.term}
              >
                <option value="">Select Here</option>
                {examTypes.map((ex) => (
                  <option key={ex} value={ex}>
                    {ex}
                  </option>
                ))}
              </select>
            )}
          </div>

          <button
            className="search-button92"
            onClick={handleSearch}
            disabled={loadingStudents || loadingClasses || loadingSemesters || loadingExams}
          >
            <span className="search-icon92"></span>
            {loadingStudents ? "Searching..." : "Search"}
          </button>
        </div>

        {showList && (
          <div className="list-section92">
            <h2>Student List</h2>

            {loadingStudents ? (
              <p>Loading students...</p>
            ) : students.length === 0 ? (
              <p>No students found.</p>
            ) : (
              <>
                <div className="select-controls92">
                  <button
                    className="select-btn92 select-all-btn92"
                    onClick={handleSelectAll}
                    disabled={allSelected}
                  >
                    Select All
                  </button>
                  <button
                    className="select-btn92 unselect-btn92"
                    onClick={handleUnselectAll}
                    disabled={!someSelected}
                  >
                    Unselect All
                  </button>
                </div>

                <table>
                  <thead>
                    <tr>
                      <th></th>
                      <th>S.No</th>
                      <th>Sr.No</th>
                      <th>Add. Number</th>
                      <th>Student Name</th>
                      <th>Father Name</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((student) => (
                      <tr key={student.id}>
                        <td>
                          <input
                            type="checkbox"
                            checked={selectedStudents.includes(student.id)}
                            onChange={() => handleCheckboxChange(student.id)}
                          />
                        </td>
                        <td>{student.sno}</td>
                        <td>{student.srno}</td>
                        <td>{student.addNumber}</td>
                        <td>{student.name}</td>
                        <td>{student.father}</td>
                        <td>
                          {declarationStatus[student.id] ? (
                            <span className="status-badge-declared">Declared</span>
                          ) : (
                            <span className="status-badge-pending">Pending</span>
                          )}
                        </td>
                        <td>
                          <button
                            className="view-marksheet-btn"
                            disabled={!declarationStatus[student.id]}
                            onClick={() => window.open(`/marksheet/${student.id}`, '_blank')}
                          >
                            View Marksheet
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
                  <button
                    className={`declare-button92 ${someSelected ? "active-pulse92" : ""}`}
                    onClick={() => handleDeclareResult(true)}
                    disabled={!someSelected}
                  >
                    Declare Result
                  </button>
                  <button
                    className="declare-button92"
                    onClick={() => handleDeclareResult(false)}
                    disabled={!someSelected}
                    style={{ background: '#ef4444' }}
                  >
                    Undeclare Result
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentResult;