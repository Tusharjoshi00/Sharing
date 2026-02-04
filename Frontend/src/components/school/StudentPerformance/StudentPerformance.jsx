// src/components/StudentPerformance.jsx
import React, { useState, useEffect, useMemo } from "react";
import { toast } from "react-toastify";
import { api } from "../../../services/api";
import "./StudentPerformance.css";

export default function StudentPerformance() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [marksLoading, setMarksLoading] = useState(false);

  const [filters, setFilters] = useState({
    class: "",
    section: "",
    subject: "",
    semester: "",
    subjectArea: "",
    examId: "",
  });

  const [marksData, setMarksData] = useState({}); // studentId → { subExamId or "total": value }

  const [classList, setClassList] = useState([]);
  const [sectionList, setSectionList] = useState([]);
  const [semesterList, setSemesterList] = useState([]);
  const [allExams, setAllExams] = useState([]);
  const [subjectsList, setSubjectsList] = useState([]);

  const schoolId = sessionStorage.getItem("schoolId") || localStorage.getItem("schoolId");

  // Load classes + subjects
  useEffect(() => {
    if (!schoolId) return;
    const loadMasterData = async () => {
      try {
        const [clsRes, subjRes] = await Promise.all([
          api.get(`/api/classes?schoolId=${schoolId}`),
          api.get(`/api/subjects?schoolId=${schoolId}${filters.class ? `&className=${encodeURIComponent(filters.class)}` : ''}`),
        ]);
        setClassList(clsRes.data || []);
        setSubjectsList(subjRes.data || []);
      } catch {
        toast.error("Failed to load classes/subjects");
      }
    };
    loadMasterData();
  }, [schoolId, filters.class]);

  // Load ALL exams once
  useEffect(() => {
    if (!schoolId) return;
    const fetchAllExams = async () => {
      try {
        const res = await api.get("/api/exams", { params: { schoolId } });
        setAllExams(res.data.exams || res.data || []);
      } catch {
        toast.error("Failed to load exams");
        setAllExams([]);
      }
    };
    fetchAllExams();
  }, [schoolId]);

  // Load semesters when class changes
  useEffect(() => {
    if (!schoolId || !filters.class) {
      setSemesterList([]);
      return;
    }
    const fetchSemesters = async () => {
      try {
        const res = await api.get(
          `/api/semesters?schoolId=${schoolId}&className=${encodeURIComponent(filters.class)}`
        );
        setSemesterList(res.data?.data || res.data || []);
      } catch {
        toast.error("Failed to load semesters");
        setSemesterList([]);
      }
    };
    fetchSemesters();
  }, [schoolId, filters.class]);

  // Update sections + reset dependent filters
  useEffect(() => {
    if (!filters.class) {
      setSectionList([]);
      return;
    }
    const selected = classList.find((c) => c.baseName === filters.class);
    const sections = selected?.sections || [];
    setSectionList(sections);

    if (filters.section && !sections.includes(filters.section)) {
      setFilters((p) => ({ ...p, section: "", examId: "" }));
    }
  }, [filters.class, classList, filters.section]);

  // Filtered exams
  const filteredExams = useMemo(() => {
    return allExams.filter((ex) => {
      return (
        (!filters.class || ex.className === filters.class) &&
        (!filters.section || ex.section === filters.section) &&
        (!filters.semester || ex.semesterName === filters.semester) &&
        (!filters.subjectArea || ex.areaType === filters.subjectArea)
      );
    });
  }, [allExams, filters.class, filters.section, filters.semester, filters.subjectArea]);

  const selectedExam = useMemo(() => {
    return filteredExams.find((ex) => ex._id === filters.examId);
  }, [filteredExams, filters.examId]);

  const subExams = selectedExam?.subExams || [];

  const filteredSubjects = useMemo(() => {
    if (!filters.subjectArea) return subjectsList;
    return subjectsList.filter((s) => s.area === filters.subjectArea);
  }, [subjectsList, filters.subjectArea]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => {
      const next = { ...prev, [name]: value };
      if (["class", "section", "semester", "subjectArea"].includes(name)) {
        next.examId = "";
      }
      return next;
    });
  };

  const handleMarksChange = (studentId, key, value) => {
    // ── Validation against Max Marks ──
    let maxAllowed = Infinity;
    if (key === "total") {
      if (subExams.length > 0) {
        maxAllowed = subExams.reduce((sum, sub) => sum + (Number(sub.maxMarks) || 0), 0);
      } else {
        maxAllowed = Number(selectedExam?.totalMarks) || 100;
      }
    } else {
      const sub = subExams.find((s) => s._id === key);
      if (sub) {
        maxAllowed = Number(sub.maxMarks) || 0;
      }
    }

    if (value !== "" && Number(value) > maxAllowed) {
      toast.warning(`Marks cannot exceed maximum (${maxAllowed})`);
      return;
    }

    setMarksData((prev) => {
      const updated = {
        ...prev,
        [studentId]: {
          ...prev[studentId],
          [key]: value,
        },
      };

      // If user changes a sub-exam mark → remove manual total (so it recalculates)
      if (key !== "total" && subExams.some((sub) => sub._id === key)) {
        if (updated[studentId].total !== undefined && updated[studentId].total !== "") {
          // keep it only if it was manually set
        } else {
          delete updated[studentId].total;
        }
      }

      return updated;
    });
  };

  const handleStatusChange = (studentId, status) => {
    setMarksData((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        status: status,
      }
    }));
  };

  const handleSearchStudents = async () => {
    if (!filters.class || !filters.section) {
      toast.warning("Class and Section are required");
      return;
    }
    setLoading(true);
    try {
      const res = await api.get("/api/performance/students", {
        params: { className: filters.class, section: filters.section, schoolId },
      });
      const data = res.data || [];
      setStudents(data);

      const initial = {};
      data.forEach((s) => {
        initial[s.id] = { status: 'MARKS' };
      });
      setMarksData(initial);

      toast.success(`Loaded ${data.length} students`);
    } catch {
      toast.error("Failed to load students");
    } finally {
      setLoading(false);
    }
  };

  // Automatically load saved marks when filters + students are ready
  useEffect(() => {
    if (
      students.length === 0 ||
      !schoolId ||
      !filters.class ||
      !filters.section ||
      !filters.semester ||
      !filters.subjectArea ||
      !filters.subject ||
      !filters.examId ||
      !selectedExam
    ) {
      return;
    }

    const loadSavedMarks = async () => {
      setMarksLoading(true);
      try {
        const examName =
          selectedExam.examName ||
          selectedExam.name ||
          selectedExam.examType ||
          `${filters.semester} Exam`;

        const res = await api.get("/api/performance/records", {
          params: {
            schoolId,
            class: filters.class,
            section: filters.section,
            term: filters.semester.toLowerCase(),
            examName,
            subjectArea: filters.subjectArea,
            subject: filters.subject,
          },
        });

        const savedRecords = res.data.records || [];

        if (savedRecords.length === 0) {
          return;
        }

        setMarksData((prev) => {
          const next = { ...prev };
          savedRecords.forEach((rec) => {
            if (rec.studentId && students.some((s) => s.id === rec.studentId)) {
              next[rec.studentId] = {
                ...next[rec.studentId],
                ...rec.subMarks,
                total: rec.marks !== null && rec.marks !== undefined ? rec.marks : "",
                status: rec.status || 'MARKS'
              };
            }
          });
          return next;
        });

        if (savedRecords.length > 0) {
          toast.info(`Loaded ${savedRecords.length} saved marks`);
        }
      } catch (err) {
        console.error("Failed to load saved marks:", err);
      } finally {
        setMarksLoading(false);
      }
    };

    const timer = setTimeout(loadSavedMarks, 300);
    return () => clearTimeout(timer);
  }, [students, filters, schoolId, selectedExam]);

  const handleSave = async () => {
    if (!schoolId) {
      toast.warning("School ID is missing. Please log in again.");
      return;
    }

    if (!filters.class || !filters.section || !filters.semester || !filters.examId || !filters.subjectArea || !filters.subject) {
      toast.warning("All filters are required to save");
      return;
    }

    const examName =
      selectedExam.examName ||
      selectedExam.name ||
      selectedExam.examType ||
      `${filters.semester} Exam`;

    setSaving(true);
    try {
      const studentMap = students.reduce((acc, s) => {
        acc[s.id] = s;
        return acc;
      }, {});

      const records = [];
      Object.entries(marksData).forEach(([studentId, marks]) => {
        const student = studentMap[studentId];
        if (!student) return;

        const status = marks.status || 'MARKS';
        let finalMarks = null;
        const subMarksObj = {};
        const hasSubExams = subExams.length > 0;
        let hasData = false;

        if (status === 'AB') {
          // Absent: no marks
          finalMarks = null;
        } else {
          // Present or ML: calculate marks
          if (hasSubExams) {
            subExams.forEach((sub) => {
              const value = marks[sub._id];
              if (value !== "" && value !== undefined) {
                const numValue = Number(value) || 0;
                subMarksObj[sub._id] = numValue;
                finalMarks = (finalMarks || 0) + numValue;
                hasData = true;
              }
            });

            // If teacher manually entered total → use that instead
            if ("total" in marks && marks.total !== "") {
              finalMarks = Number(marks.total) || 0;
              hasData = true;
            }
          } else {
            if ("total" in marks && marks.total !== "") {
              finalMarks = Number(marks.total) || 0;
              hasData = true;
            }
          }

          if (status === 'MARKS') {
            if (!hasData) {
              finalMarks = 0;
            }
          } else if (status === 'ML') {
            if (!hasData) {
              finalMarks = 'ML';
            }
          }
        }

        records.push({
          studentId,
          admissionNo: student.adm,
          rollNo: student.roll,
          studentName: student.name,
          marks: finalMarks,
          subMarks: subMarksObj,
          status,
        });
      });

      if (records.length === 0) {
        toast.warning("No marks entered to save");
        return;
      }

      const payload = {
        schoolId,
        class: filters.class,
        section: filters.section,
        term: filters.semester.toLowerCase(),
        examName,
        subjectArea: filters.subjectArea,
        subject: filters.subject,
        records,
      };

      const res = await api.post("/api/performance/marks", payload);
      toast.success(res.data?.message || "Marks saved successfully!");
    } catch (error) {
      console.error("Save error:", error);
      toast.error(error.response?.data?.message || "Error saving marks");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="sp-container-premium">
      <div className="sp-header-premium">
        <h1>Marks Entry</h1>
        <p>Enter marks for each component of the selected exam</p>
      </div>

      <div className="sp-card-premium">
        <div className="sp-filters-premium">
          <div className="filter-row">
            <div className="filter-group-premium">
              <label>Class *</label>
              <select name="class" value={filters.class} onChange={handleFilterChange}>
                <option value="">Select Class</option>
                {classList.map((cls) => (
                  <option key={cls._id || cls.baseName} value={cls.baseName}>
                    {cls.baseName}
                  </option>
                ))}
              </select>
            </div>
            <div className="filter-group-premium">
              <label>Section *</label>
              <select name="section" value={filters.section} onChange={handleFilterChange}>
                <option value="">Select Section</option>
                {sectionList.map((sec) => (
                  <option key={sec} value={sec}>{sec}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="filter-row">
            <div className="filter-group-premium">
              <label>Subject *</label>
              <select name="subject" value={filters.subject} onChange={handleFilterChange}>
                <option value="">Select Subject</option>
                {filteredSubjects.map((sub) => (
                  <option key={sub._id || sub.name} value={sub.name}>
                    {sub.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="filter-group-premium">
              <label>Semester/Term *</label>
              <select name="semester" value={filters.semester} onChange={handleFilterChange}>
                <option value="">Select Semester</option>
                {semesterList.map((sem) => (
                  <option key={sem._id || sem.term} value={sem.term}>
                    {sem.term} {sem.weightage ? `(${sem.weightage}%)` : ""}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="filter-row">
            <div className="filter-group-premium">
              <label>Subject Area *</label>
              <select name="subjectArea" value={filters.subjectArea} onChange={handleFilterChange}>
                <option value="">Select Area</option>
                <option value="Scholastic">Scholastic</option>
                <option value="Co-Scholastic">Co-Scholastic</option>
                <option value="Other Subjects">Other Subjects</option>
                <option value="Additional Subjects">Additional Subjects</option>
              </select>
            </div>
            <div className="filter-group-premium">
              <label>Exam *</label>
              <select name="examId" value={filters.examId} onChange={handleFilterChange}>
                <option value="">Select Exam</option>
                {filteredExams.map((ex) => (
                  <option key={ex._id} value={ex._id}>
                    {ex.examName || ex.name || "Unnamed Exam"}
                    {ex.semesterName ? ` • ${ex.semesterName}` : ""}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="sp-actions-premium">
            <button
              className="btn-search-premium"
              onClick={handleSearchStudents}
              disabled={loading || !filters.class || !filters.section}
            >
              {loading ? "Loading students..." : "Load Students"}
            </button>
            <button
              className="btn-save-premium"
              onClick={handleSave}
              disabled={
                saving ||
                students.length === 0 ||
                !filters.class ||
                !filters.section ||
                !filters.examId ||
                !filters.subject ||
                !filters.semester ||
                !filters.subjectArea
              }
            >
              {saving ? "Saving..." : marksLoading ? "Loading marks..." : "Save Marks"}
            </button>
          </div>
        </div>
      </div>

      {students.length > 0 && (
        <div className="sp-card-premium">
          <div className="table-wrapper-premium" style={{ overflowX: "auto" }}>
            <table className="sp-table-premium">
              <thead>
                <tr>
                  <th style={{ minWidth: "60px" }}>S.No</th>
                  <th style={{ minWidth: "80px" }}>Roll No</th>
                  <th style={{ minWidth: "100px" }}>Admission No</th>
                  <th style={{ minWidth: "180px" }}>Student Name</th>
                  <th style={{ minWidth: "250px" }}>Status</th>

                  {subExams.length > 0 ? (
                    <>
                      {subExams.map((sub) => (
                        <th key={sub._id} style={{ minWidth: "120px" }}>
                          {sub.name || "Component"}
                          <br />
                          <small>Max: {sub.maxMarks || "?"}</small>
                        </th>
                      ))}
                      <th>Total (Max: {subExams.reduce((sum, sub) => sum + (Number(sub.maxMarks) || 0), 0)})</th>
                    </>
                  ) : (
                    <th>Marks (Max: {selectedExam?.totalMarks || "?"})</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {students.map((student, index) => {
                  const studentMarks = marksData[student.id] || {};
                  const hasSubExams = subExams.length > 0;

                  // Calculate total only from sub-exams
                  const calculatedTotal = subExams.reduce((sum, sub) => {
                    const val = studentMarks[sub._id];
                    return sum + (val !== "" && val !== undefined ? Number(val) || 0 : 0);
                  }, 0);

                  return (
                    <tr key={student.id}>
                      <td>{index + 1}</td>
                      <td>{student.roll || "—"}</td>
                      <td>{student.adm || "—"}</td>
                      <td className="student-name-premium">{student.name || "—"}</td>
                      <td>
                        <div className="status-radio-group-table">
                          <label className={`status-radio-label ${studentMarks.status === "MARKS" ? "active" : ""}`}>
                            <input
                              type="radio"
                              name={`status-${student.id}`}
                              value="MARKS"
                              checked={studentMarks.status === "MARKS"}
                              onChange={() => handleStatusChange(student.id, "MARKS")}
                            />
                            <span className="radio-circle"></span>
                            Present
                          </label>
                          <label className={`status-radio-label ${studentMarks.status === "AB" ? "active" : ""}`}>
                            <input
                              type="radio"
                              name={`status-${student.id}`}
                              value="AB"
                              checked={studentMarks.status === "AB"}
                              onChange={() => handleStatusChange(student.id, "AB")}
                            />
                            <span className="radio-circle"></span>
                            Absent
                          </label>
                          <label className={`status-radio-label ${studentMarks.status === "ML" ? "active" : ""}`}>
                            <input
                              type="radio"
                              name={`status-${student.id}`}
                              value="ML"
                              checked={studentMarks.status === "ML"}
                              onChange={() => handleStatusChange(student.id, "ML")}
                            />
                            <span className="radio-circle"></span>
                            Medical Leave
                          </label>
                        </div>
                      </td>

                      {studentMarks.status === 'AB' ? (
                        hasSubExams ? (
                          <>
                            {subExams.map((sub) => (
                              <td key={sub._id} style={{ backgroundColor: '#f5f5f5', textAlign: 'center' }}>—</td>
                            ))}
                            <td style={{ backgroundColor: '#f5f5f5', textAlign: 'center', fontWeight: "bold" }}>—</td>
                          </>
                        ) : (
                          <td style={{ backgroundColor: '#f5f5f5', textAlign: 'center' }}>—</td>
                        )
                      ) : hasSubExams ? (
                        <>
                          {subExams.map((sub) => {
                            const value = studentMarks[sub._id] ?? "";
                            return (
                              <td key={sub._id}>
                                <input
                                  type="number"
                                  min="0"
                                  max={sub.maxMarks || 100}
                                  className="marks-input-premium"
                                  value={value}
                                  onChange={(e) =>
                                    handleMarksChange(student.id, sub._id, e.target.value)
                                  }
                                  placeholder="—"
                                />
                              </td>
                            );
                          })}

                          <td style={{ fontWeight: "bold" }}>
                            {studentMarks.total !== undefined && studentMarks.total !== "" ? (
                              <input
                                type="number"
                                min="0"
                                max={subExams.reduce((sum, sub) => sum + (Number(sub.maxMarks) || 0), 0)}
                                className="marks-input-premium"
                                value={studentMarks.total}
                                onChange={(e) =>
                                  handleMarksChange(student.id, "total", e.target.value)
                                }
                                placeholder="—"
                              />
                            ) : (
                              <span>{calculatedTotal > 0 ? calculatedTotal : "—"}</span>
                            )}
                          </td>
                        </>
                      ) : (
                        <td>
                          <input
                            type="number"
                            min="0"
                            className="marks-input-premium"
                            value={studentMarks.total ?? ""}
                            onChange={(e) =>
                              handleMarksChange(student.id, "total", e.target.value)
                            }
                            placeholder="—"
                          />
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {students.length === 0 && !loading && filters.class && filters.section && (
        <div className="sp-no-data">No students found in this class/section</div>
      )}
    </div>
  );
}