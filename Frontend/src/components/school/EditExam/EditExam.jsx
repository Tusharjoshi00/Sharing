// src/pages/EditExam.jsx
import React, { useState, useEffect } from "react";
import { api } from "../../../services/api";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./EditExam.css";

const areaTypes = [
  "Scholastic",
  "Co-Scholastic",
  "Other Subjects",
  "Additional Subjects"
];

const EditExam = () => {
  const [schoolId, setSchoolId] = useState("");
  const [classList, setClassList] = useState([]);
  const [semesters, setSemesters] = useState([]);

  // Search filters
  const [search, setSearch] = useState({
    className: "",
    semesterName: "",
    areaType: ""
  });

  // Found exams (now multiple per section)
  const [foundExams, setFoundExams] = useState([]);

  // Form state for ALL exams (keyed by examId_subId)
  const [examForms, setExamForms] = useState({});

  // Semester marks control
  const [semesterTotal, setSemesterTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);

  // Load school & classes
  useEffect(() => {
    const sid = sessionStorage.getItem("schoolId");
    if (sid) {
      setSchoolId(sid);
      loadClasses(sid);
    }
  }, []);

  const loadClasses = async (sid) => {
    try {
      const res = await api.get(`/api/classes?schoolId=${sid}`);
      setClassList(Array.isArray(res.data) ? res.data : (res.data?.data || []));
    } catch (err) {
      toast.error("Failed to load classes");
    }
  };

  // Fetch semesters when class changes
  useEffect(() => {
    if (!schoolId || !search.className) {
      setSemesters([]);
      return;
    }

    const fetchSemesters = async () => {
      try {
        const url = `/api/semesters?schoolId=${schoolId}&className=${encodeURIComponent(search.className)}`;
        const res = await api.get(url);
        if (res.data?.success && Array.isArray(res.data.data)) {
          setSemesters(res.data.data);
        }
      } catch (err) {
        toast.error("Could not load terms/semesters");
      }
    };

    fetchSemesters();
  }, [schoolId, search.className]);

  // Load semester total when exams are found
  useEffect(() => {
    if (foundExams.length === 0 || !schoolId) {
      setSemesterTotal(0);
      return;
    }

    const fetchWeightage = async () => {
      try {
        const firstExam = foundExams[0];
        const url = `/api/semesters?schoolId=${schoolId}&className=${encodeURIComponent(firstExam.className)}`;
        const res = await api.get(url);
        if (res.data?.success && res.data.data?.length > 0) {
          const sem = res.data.data.find(s => s.term === firstExam.semesterName);
          setSemesterTotal(sem?.weightage ? Number(sem.weightage) : 0);
        }
      } catch (err) {
        setSemesterTotal(0);
      }
    };

    fetchWeightage();
  }, [foundExams, schoolId]);

  const handleSearchClassChange = (e) => {
    const value = e.target.value;
    setSearch(prev => ({
      ...prev,
      className: value,
      semesterName: ""
    }));
  };

  const handleSearchChange = (e) => {
    const { name, value } = e.target;
    setSearch(prev => ({ ...prev, [name]: value }));
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!search.className || !search.semesterName || !search.areaType) {
      toast.warn("Class, Term and Area Type are required");
      return;
    }

    setSearching(true);
    setFoundExams([]);
    setExamForms({});

    try {
      const params = {
        schoolId,
        className: search.className,
        semesterName: search.semesterName,
        areaType: search.areaType
      };

      const res = await api.get("/api/exams/filter", { params });
      const exams = res.data.exams || [];

      if (exams.length === 0) {
        toast.info("No exams found for this combination");
        return;
      }

      setFoundExams(exams);

      // Initialize form state for all exams
      const initialForms = {};
      exams.forEach(exam => {
        if (exam.subExams && exam.subExams.length > 0) {
          exam.subExams.forEach(sub => {
            const key = `${exam._id}_${sub._id}`;
            initialForms[key] = {
              examId: exam._id,
              subId: sub._id,
              name: sub.name || "",
              maxMarks: sub.maxMarks ?? sub.totalMarks ?? "",
              passingMarks: sub.passingMarks ?? ""
            };
          });
        } else {
          // Stand-alone exam
          const key = `${exam._id}_main`;
          initialForms[key] = {
            examId: exam._id,
            subId: "main",
            name: exam.examName || exam.name || "",
            maxMarks: exam.totalMarks ?? exam.maxMarks ?? "",
            passingMarks: exam.passingMarks ?? ""
          };
        }
      });
      setExamForms(initialForms);

      toast.success(`Loaded ${exams.length} exams`);
    } catch (err) {
      toast.error("Failed to search exams");
    } finally {
      setSearching(false);
    }
  };

  const handleExamFormChange = (examId, subId, e) => {
    const { name, value } = e.target;
    const key = `${examId}_${subId}`;
    setExamForms(prev => ({
      ...prev,
      [key]: {
        ...prev[key],
        [name]: value
      }
    }));
  };

  const handleSaveSingle = async (examId, subId) => {
    const key = `${examId}_${subId}`;
    if (!examForms[key]) return;

    setLoading(true);

    const form = examForms[key];
    const newMax = Number(form.maxMarks) || 0;

    try {
      if (subId === "main") {
        // Update stand-alone exam
        const payload = {
          examName: (form.name || "").trim(),
          totalMarks: newMax,
          passingMarks: Number(form.passingMarks) || 0
        };

        const res = await api.put(`/api/exams/${examId}`, payload);

        if (res.data?.success) {
          toast.success(`${form.name || "Exam"} updated!`);

          // Update local state
          setFoundExams(prev => prev.map(exam =>
            exam._id === examId ? { ...exam, ...payload } : exam
          ));

          // Sync form state
          setExamForms(prev => ({
            ...prev,
            [key]: {
              ...prev[key],
              name: payload.examName,
              maxMarks: payload.totalMarks,
              passingMarks: payload.passingMarks
            }
          }));
        }
      } else {
        // Update sub-exam
        const payload = {
          name: (form.name || "").trim(),
          maxMarks: newMax,
          passingMarks: Number(form.passingMarks) || 0
        };

        const res = await api.put(
          `/api/exams/${examId}/subexam/${subId}`,
          payload
        );

        if (res.data?.success) {
          toast.success(`${form.name || "Component"} updated!`);

          // Update local state
          setFoundExams(prev => prev.map(exam =>
            exam._id === examId
              ? {
                ...exam,
                subExams: exam.subExams.map(sub =>
                  sub._id === subId ? { ...sub, ...payload } : sub
                )
              }
              : exam
          ));

          // Sync form state
          setExamForms(prev => ({
            ...prev,
            [key]: {
              ...prev[key],
              ...payload
            }
          }));
        }
      }
    } catch (err) {
      toast.error("Update failed");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAll = async () => {
    setLoading(true);
    let hasError = false;

    for (const key in examForms) {
      const form = examForms[key];
      const { examId, subId, name, maxMarks, passingMarks } = form;

      try {
        if (subId === "main") {
          const payload = {
            examName: (name || "").trim(),
            totalMarks: Number(maxMarks) || 0,
            passingMarks: Number(passingMarks) || 0
          };
          await api.put(`/api/exams/${examId}`, payload);
          setFoundExams(prev => prev.map(exam =>
            exam._id === examId ? { ...exam, ...payload } : exam
          ));
          setExamForms(prev => ({
            ...prev,
            [key]: {
              ...prev[key],
              name: payload.examName,
              maxMarks: payload.totalMarks,
              passingMarks: payload.passingMarks
            }
          }));
        } else {
          const payload = {
            name: (name || "").trim(),
            maxMarks: Number(maxMarks) || 0,
            passingMarks: Number(passingMarks) || 0
          };
          await api.put(`/api/exams/${examId}/subexam/${subId}`, payload);
          setFoundExams(prev => prev.map(exam =>
            exam._id === examId
              ? {
                ...exam,
                subExams: exam.subExams.map(sub =>
                  sub._id === subId ? { ...sub, ...payload } : sub
                )
              }
              : exam
          ));
          setExamForms(prev => ({
            ...prev,
            [key]: {
              ...prev[key],
              ...payload
            }
          }));
        }
      } catch (err) {
        toast.error(`Failed to update ${name || subId}`);
        hasError = true;
      }
    }

    if (!hasError) {
      toast.success("All components updated successfully!");
    }
    setLoading(false);
  };

  return (
    <div className="addExam__container">
      <ToastContainer position="top-right" autoClose={3500} />

      <div className="addExam__header">
        <h2 className="addExam__title">Edit Examination Components</h2>
        <p className="addExam__subtitle">
          Search and directly edit all components (PT-1, Theory, etc.) for all sections
        </p>
      </div>

      {/* SEARCH CARD */}
      <div className="addExam__card">
        <div className="addExam__cardTitle">Search Exams</div>
        <form onSubmit={handleSearch}>
          <div className="addExam__grid">
            <div className="addExam__field">
              <label>Class *</label>
              <select
                value={search.className}
                onChange={handleSearchClassChange}
                className="addExam__select"
                required
              >
                <option value="">Select Class</option>
                {classList.map(cls => (
                  <option key={cls._id || cls.baseName} value={cls.baseName}>
                    {cls.baseName}
                  </option>
                ))}
              </select>
            </div>

            <div className="addExam__field">
              <label>Term/Semester *</label>
              <select
                name="semesterName"
                value={search.semesterName}
                onChange={handleSearchChange}
                className="addExam__select"
                required
              >
                <option value="">Select Term</option>
                {semesters.map(s => (
                  <option key={s._id} value={s.term}>
                    {s.term} {s.weightage ? `(${s.weightage})` : ""}
                  </option>
                ))}
              </select>
            </div>

            <div className="addExam__field">
              <label>Area Type *</label>
              <select
                name="areaType"
                value={search.areaType}
                onChange={handleSearchChange}
                className="addExam__select"
                required
              >
                <option value="">Select Area</option>
                {areaTypes.map(a => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="addExam__actions" style={{ marginTop: "24px" }}>
            <button type="submit" className="addExam__submitBtn" disabled={searching}>
              {searching ? "Searching..." : "Search"}
            </button>
          </div>
        </form>
      </div>

      {/* EDIT COMPONENTS — grouped by section */}
      {foundExams.length > 0 && (
        <>
          <div className="addExam__card" style={{ marginTop: "24px" }}>
            <div className="addExam__cardTitle">
              Editing Components for {foundExams.length} Sections
            </div>

            {semesterTotal > 0 && (
              <div style={{
                margin: "16px 0 24px",
                padding: "14px",
                background: "#ecfdf5",
                border: "1px solid #6ee7b7",
                borderRadius: "10px",
                fontSize: "15px"
              }}>
                Semester total: <strong>{semesterTotal}</strong> marks per section
              </div>
            )}

            {foundExams.map(exam => (
              <div key={exam._id} style={{ marginBottom: "32px" }}>
                <h3 style={{
                  marginBottom: "16px",
                  padding: "12px 16px",
                  background: "#f1f5f9",
                  borderRadius: "8px",
                  border: "1px solid #e2e8f0"
                }}>
                  Section: {exam.section}
                </h3>

                {(exam.subExams?.length > 0 || exam.examName) ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                    {exam.subExams?.length > 0 ? (
                      exam.subExams.map((sub) => {
                        const key = `${exam._id}_${sub._id}`;
                        const form = examForms[key] || {};

                        return (
                          <div
                            key={sub._id}
                            className="addExam__subExam"
                            style={{ background: "#f8fafc", borderColor: "#e2e8f0" }}
                          >
                            <div className="addExam__subExamHeader">
                              <span>{sub.name || "Unnamed Component"}</span>
                            </div>

                            <div className="addExam__grid addExam__grid--three">
                              <div className="addExam__field">
                                <label>Name</label>
                                <input
                                  name="name"
                                  value={form.name ?? ""}
                                  onChange={(e) => handleExamFormChange(exam._id, sub._id, e)}
                                  className="addExam__input"
                                />
                              </div>

                              <div className="addExam__field">
                                <label>Max Marks</label>
                                <input
                                  type="number"
                                  name="maxMarks"
                                  value={form.maxMarks ?? ""}
                                  onChange={(e) => handleExamFormChange(exam._id, sub._id, e)}
                                  className="addExam__input"
                                  min="0"
                                />
                              </div>

                              <div className="addExam__field">
                                <label>Passing Marks</label>
                                <input
                                  type="number"
                                  name="passingMarks"
                                  value={form.passingMarks ?? ""}
                                  onChange={(e) => handleExamFormChange(exam._id, sub._id, e)}
                                  className="addExam__input"
                                  min="0"
                                />
                              </div>
                            </div>

                            <div style={{ marginTop: "16px", textAlign: "right" }}>
                              <button
                                type="button"
                                onClick={() => handleSaveSingle(exam._id, sub._id)}
                                className="addExam__modalBtnPrimary"
                                style={{ padding: "8px 20px", fontSize: "14px" }}
                                disabled={loading}
                              >
                                Save This Component
                              </button>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div
                        className="addExam__subExam"
                        style={{ background: "#f8fafc", borderColor: "#e2e8f0" }}
                      >
                        <div className="addExam__subExamHeader">
                          <span>{exam.examName || "Unnamed Component"}</span>
                        </div>

                        <div className="addExam__grid addExam__grid--three">
                          <div className="addExam__field">
                            <label>Name</label>
                            <input
                              name="name"
                              value={examForms[`${exam._id}_main`]?.name ?? ""}
                              onChange={(e) => handleExamFormChange(exam._id, "main", e)}
                              className="addExam__input"
                            />
                          </div>

                          <div className="addExam__field">
                            <label>Max Marks</label>
                            <input
                              type="number"
                              name="maxMarks"
                              value={examForms[`${exam._id}_main`]?.maxMarks ?? ""}
                              onChange={(e) => handleExamFormChange(exam._id, "main", e)}
                              className="addExam__input"
                              min="0"
                            />
                          </div>

                          <div className="addExam__field">
                            <label>Passing Marks</label>
                            <input
                              type="number"
                              name="passingMarks"
                              value={examForms[`${exam._id}_main`]?.passingMarks ?? ""}
                              onChange={(e) => handleExamFormChange(exam._id, "main", e)}
                              className="addExam__input"
                              min="0"
                            />
                          </div>
                        </div>

                        <div style={{ marginTop: "16px", textAlign: "right" }}>
                          <button
                            type="button"
                            onClick={() => handleSaveSingle(exam._id, "main")}
                            className="addExam__modalBtnPrimary"
                            style={{ padding: "8px 20px", fontSize: "14px" }}
                            disabled={loading}
                          >
                            Save This Component
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <p style={{ color: "#e53e3e", padding: "16px" }}>
                    No components found for this section.
                  </p>
                )}
              </div>
            ))}
          </div>

          {/* Final action buttons */}
          <div className="addExam__actions" style={{ marginTop: "32px" }}>
            <button
              type="button"
              onClick={handleSaveAll}
              className="addExam__submitBtn"
              disabled={loading}
            >
              {loading ? "Saving All..." : "Save All Components"}
            </button>
          </div>
        </>
      )}

      {foundExams.length === 0 && !searching && (
        <div style={{ margin: "40px auto", textAlign: "center", color: "#718096" }}>
          <p>Use the search filters above to find and edit exam components.</p>
        </div>
      )}
    </div>
  );
};

export default EditExam;
