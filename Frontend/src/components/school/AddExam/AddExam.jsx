import React, { useState, useEffect } from "react";
import { api } from "../../../services/api";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./AddExam.css";

const examTypes = [
  "Periodic Test",
  "Unit Test",
  "Mid-Term",
  "Half-Yearly",
  "Pre-Board",
  "Annual",
  "Final",
  "Board"
];

const areaTypes = [
  "Scholastic",
  "Co-Scholastic",
  "Other Subjects",
  "Additional Subjects"
];

const AddExam = () => {
  const [formData, setFormData] = useState({
    className: "",
    semesterName: "",
    areaType: "",
    includeInMarksheet: true,
    includeInResult: true,
    subExams: [{ name: "", maxMarks: "", passingMarks: "" }]
  });

  const [loading, setLoading] = useState(false);
  const [schoolId, setSchoolId] = useState("");
  const [classList, setClassList] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [sections, setSections] = useState([]);

  // States for exams marks calculation
  const [semesterTotalMarks, setSemesterTotalMarks] = useState(0);
  const [existingExams, setExistingExams] = useState([]);
  const [subExamsUsedMarks, setSubExamsUsedMarks] = useState(0);
  const [subExamsRemainingMarks, setSubExamsRemainingMarks] = useState(0);

  // Fetch schoolId and initial data
  useEffect(() => {
    const storedSchoolId = sessionStorage.getItem("schoolId");
    if (storedSchoolId) {
      setSchoolId(storedSchoolId);
      fetchClasses(storedSchoolId);
      fetchSemesters(storedSchoolId);
    }
  }, []);

  // Refetch semesters when class changes
  useEffect(() => {
    if (!schoolId) return;
    fetchSemesters(schoolId, formData.className || null);
  }, [formData.className, schoolId]);

  // Fetch semester weightage when class + semester selected
  useEffect(() => {
    if (!schoolId || !formData.className || !formData.semesterName) {
      setSemesterTotalMarks(0);
      return;
    }

    const fetchSemesterAndExams = async () => {
      try {
        // Fetch Weightage
        const semUrl = `/api/semesters?schoolId=${schoolId}&className=${encodeURIComponent(formData.className)}`;
        const semRes = await api.get(semUrl);

        if (semRes.data?.success && semRes.data.data?.length > 0) {
          const matching = semRes.data.data.find(s => s.term === formData.semesterName);
          if (matching?.weightage) {
            setSemesterTotalMarks(Number(matching.weightage));
          } else {
            setSemesterTotalMarks(0);
          }
        }

        // Fetch Existing Exams
        const examUrl = `/api/exams/filter?schoolId=${schoolId}&className=${encodeURIComponent(formData.className)}&semesterName=${encodeURIComponent(formData.semesterName)}`;
        const examRes = await api.get(examUrl);
        const allFiltered = examRes.data.exams || [];

        // Group by examName to avoid counting per-section duplicates
        const uniqueExams = [];
        const seenNames = new Set();
        allFiltered.forEach(ex => {
          const name = ex.examName || ex.name;
          if (!seenNames.has(name)) {
            uniqueExams.push(ex);
            seenNames.add(name);
          }
        });
        setExistingExams(uniqueExams);

      } catch (err) {
        console.error("Could not load details:", err);
        setSemesterTotalMarks(0);
        setExistingExams([]);
      }
    };

    fetchSemesterAndExams();
  }, [schoolId, formData.className, formData.semesterName]);

  // Calculate used / remaining marks for exams
  useEffect(() => {
    const existingUsed = existingExams.reduce((sum, ex) => sum + (Number(ex.totalMarks || ex.maxMarks) || 0), 0);
    const newUsed = formData.subExams.reduce((sum, sub) => sum + (Number(sub.maxMarks) || 0), 0);
    const totalUsed = existingUsed + newUsed;

    setSubExamsUsedMarks(totalUsed);
    setSubExamsRemainingMarks(Math.max(0, semesterTotalMarks - totalUsed));
  }, [formData.subExams, semesterTotalMarks, existingExams]);

  const fetchClasses = async (schoolId) => {
    try {
      const response = await api.get(`/api/classes?schoolId=${schoolId}`);
      setClassList(response.data || []);
    } catch (error) {
      console.error("Error fetching classes:", error);
      toast.error("Failed to fetch classes");
    }
  };

  const fetchSemesters = async (schoolId, selectedClass = null) => {
    try {
      let url = `/api/semesters?schoolId=${schoolId}`;
      if (selectedClass) url += `&className=${encodeURIComponent(selectedClass)}`;

      const response = await api.get(url);
      if (response.data?.success) {
        setSemesters(response.data.data || []);
      } else {
        setSemesters([]);
      }
    } catch (error) {
      console.error("Error fetching semesters:", error);
      setSemesters([]);
    }
  };

  const handleClassChange = (e) => {
    const selectedClass = e.target.value;
    setFormData(prev => ({ ...prev, className: selectedClass }));

    if (selectedClass) {
      fetchSubjects(selectedClass);
      fetchSections(selectedClass);
    } else {
      setSections([]);
    }
  };

  const fetchSubjects = async (className) => {
    try {
      const response = await api.get(`/api/subjects?schoolId=${schoolId}`);
      const allSubjects = response.data || [];

      const classSubjects = allSubjects.filter(subject =>
        subject.classes && subject.classes.includes(className)
      );

      const initializedSubjects = classSubjects.map(subject => ({
        _id: subject._id,
        name: subject.name,
        maxMarks: 0,
        checkSeparately: false
      }));

      setSubjects(initializedSubjects);
    } catch (error) {
      console.error("Error fetching subjects:", error);
      toast.error("Failed to fetch subjects");
    }
  };

  const fetchSections = async (className) => {
    try {
      const response = await api.get(`/api/classes?schoolId=${schoolId}`);
      const classes = response.data || [];
      const selectedClass = classes.find(c => c.baseName === className);
      if (selectedClass) {
        setSections(selectedClass.sections || []);
      } else {
        setSections([]);
      }
    } catch (error) {
      console.error("Error fetching sections:", error);
      toast.error("Failed to fetch sections");
      setSections([]);
    }
  };

  const handleSubjectMaxMarksChange = (index, value) => {
    const updatedSubjects = [...subjects];
    updatedSubjects[index].maxMarks = parseFloat(value) || 0;
    setSubjects(updatedSubjects);
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const handleSubExamChange = (index, field, value) => {
    setFormData(prev => {
      const updated = [...prev.subExams];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, subExams: updated };
    });
  };

  const addSubExam = () => {
    if (subExamsRemainingMarks <= 0 && semesterTotalMarks > 0) {
      toast.warn("No remaining marks left to allocate.");
      return;
    }

    // Optional: prevent empty addition
    const last = formData.subExams[formData.subExams.length - 1];
    if (last && (!last.name.trim() || !last.maxMarks)) {
      toast.warn("Please fill the current sub-exam before adding new one");
      return;
    }

    setFormData(prev => ({
      ...prev,
      subExams: [...prev.subExams, { name: "", maxMarks: "", passingMarks: "" }]
    }));
  };
  const removeSubExam = (index) => {
    if (formData.subExams.length <= 1) {
      toast.warn("At least one sub-exam is required.");
      return;
    }
    setFormData(prev => ({
      ...prev,
      subExams: prev.subExams.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.className) return toast.error("Please select a class");
    if (!formData.semesterName) return toast.error("Please select a semester");

    // Check for duplicates with existing exams
    const existingNames = existingExams.map(ex => (ex.examName || ex.name || "").toLowerCase().trim());
    const newNames = formData.subExams.map(s => s.name.toLowerCase().trim());

    const duplicateInNew = newNames.some((name, idx) => newNames.indexOf(name) !== idx);
    const duplicateWithExisting = newNames.some(name => existingNames.includes(name));

    if (duplicateInNew) return toast.error("Duplicate exam names in current list");
    if (duplicateWithExisting) return toast.error("One or more exams already exist for this term");

    // Validate that all exams have names and marks
    const invalid = formData.subExams.some(s => !s.name.trim() || !s.maxMarks);
    if (invalid) return toast.error("All exams must have a name and max marks");

    const existingUsed = existingExams.reduce((sum, ex) => sum + (Number(ex.totalMarks || ex.maxMarks) || 0), 0);
    const subTotal = formData.subExams.reduce((sum, s) => sum + (Number(s.maxMarks) || 0), 0);

    if ((existingUsed + subTotal) > semesterTotalMarks && semesterTotalMarks > 0) {
      toast.error(`Total marks (${existingUsed + subTotal}) exceeds semester limit (${semesterTotalMarks})`);
      return;
    }

    setLoading(true);

    try {
      // Send multiple requests - one for each "sub-exam" per section
      const createPromises = [];
      formData.subExams.forEach(s => {
        sections.forEach(section => {
          const payload = {
            schoolId,
            className: formData.className,
            section,
            semesterName: formData.semesterName,
            examName: s.name.trim(),
            examType: "Mid-Term", // Default or we could add a field per exam
            areaType: formData.areaType,
            includeInMarksheet: formData.includeInMarksheet,
            includeInResult: formData.includeInResult,
            hasSubExams: false, // These are individual exams now
            totalMarks: Number(s.maxMarks) || 0,
            passingMarks: Number(s.passingMarks) || 0
          };
          createPromises.push(api.post("/api/exams", payload));
        });
      });

      const results = await Promise.all(createPromises);
      const allSuccessful = results.every(res => res.data?.success);

      if (allSuccessful) {
        toast.success(`${formData.subExams.length * sections.length} Exams created successfully for ${sections.length} sections!`);
        setFormData({
          className: "",
          semesterName: "",
          areaType: "",
          includeInMarksheet: true,
          includeInResult: true,
          subExams: [{ name: "", maxMarks: "", passingMarks: "" }]
        });
        setSubjects([]);
        setSections([]);
      } else {
        toast.error("Some exams failed to create. Please check and try again.");
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Server error while creating exams");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="addExam__container">
      <ToastContainer position="top-right" autoClose={4000} />

      <div className="addExam__header">
        <h1 className="addExam__title">Add New Exam</h1>
        <p className="addExam__subtitle">Configure exam details and sub-exam parts</p>
      </div>

      <form onSubmit={handleSubmit} className="addExam__form">
        {/* Basic Information */}
        <div className="addExam__card">
          <div className="addExam__cardTitle">Basic Information</div>
          <div className="addExam__grid">
            <div className="addExam__field">
              <label className="addExam__label">Class <span className="addExam__required">*</span></label>
              <select value={formData.className} onChange={handleClassChange} className="addExam__select" required>
                <option value="">Select Class</option>
                {classList.map(c => (
                  <option key={c._id || c.baseName} value={c.baseName || c.name}>
                    {c.baseName || c.name}
                  </option>
                ))}
              </select>
              {sections.length > 0 && (
                <div style={{ marginTop: '8px', fontSize: '0.9rem', color: '#666' }}>
                  <strong>Sections:</strong> {sections.join(', ')} ({sections.length} sections)
                </div>
              )}
            </div>



            <div className="addExam__field">
              <label className="addExam__label">Semester <span className="addExam__required">*</span></label>
              <select
                value={formData.semesterName}
                onChange={e => setFormData(p => ({ ...p, semesterName: e.target.value }))}
                className="addExam__select"
                required
              >
                <option value="">Select Semester</option>
                {semesters.map(s => (
                  <option key={s._id} value={s.term}>
                    {s.term} ({s.weightage || '?'} marks)
                  </option>
                ))}
              </select>
            </div>

            <div className="addExam__field">
              <label className="addExam__label">Area Type <span className="addExam__required">*</span></label>
              <select
                value={formData.areaType}
                onChange={e => setFormData(p => ({ ...p, areaType: e.target.value }))}
                className="addExam__select"
                required
              >
                <option value="">Select Area</option>
                {areaTypes.map(a => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>

            <div style={{ marginTop: '24px', paddingTop: '20px', borderTop: '1px dashed #e2e8f0' }}>
              <div className="addExam__field" style={{ marginBottom: '16px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    name="includeInMarksheet"
                    checked={formData.includeInMarksheet}
                    onChange={handleInputChange}
                  />
                  Include this exam in the final marksheet
                </label>
              </div>

              <div className="addExam__field">
                <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    name="includeInResult"
                    checked={formData.includeInResult}
                    onChange={handleInputChange}
                  />
                  Include this exam in final evaluation / result calculation
                </label>
              </div>
            </div>
          </div>
        </div>


        {/* Exams / Parts – always visible */}
        <div className="addExam__card">
          <div className="addExam__cardTitle"> Add Exams</div>

          {semesterTotalMarks > 0 && (
            <div
              style={{
                margin: "16px 0 20px",
                padding: "16px",
                background: "#f0fdf4",
                border: "1px solid #bbf7d0",
                borderRadius: "10px",
                fontSize: "0.95rem"
              }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px' }}>
                <div>
                  <span style={{ color: '#166534', fontSize: '0.8rem', textTransform: 'uppercase', fontWeight: 'bold' }}>Semester Weightage</span>
                  <div style={{ fontSize: '1.2rem', fontWeight: '800', color: '#065f46' }}>{semesterTotalMarks}</div>
                </div>
                <div>
                  <span style={{ color: '#166534', fontSize: '0.8rem', textTransform: 'uppercase', fontWeight: 'bold' }}>Total Allocated</span>
                  <div style={{ fontSize: '1.2rem', fontWeight: '800', color: '#166534' }}>{subExamsUsedMarks}</div>
                </div>
                <div>
                  <span style={{ color: subExamsRemainingMarks > 0 ? "#166534" : "#991b1b", fontSize: '0.8rem', textTransform: 'uppercase', fontWeight: 'bold' }}>Remaining Marks</span>
                  <div style={{ fontSize: '1.2rem', fontWeight: '800', color: subExamsRemainingMarks > 0 ? "#166534" : "#991b1b" }}>{subExamsRemainingMarks}</div>
                </div>
              </div>
            </div>
          )}

          {existingExams.length > 0 && (
            <div style={{ marginBottom: '24px', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
              <h4 style={{ margin: '0 0 12px 0', fontSize: '0.9rem', color: '#64748b' }}>Existing Exams for this Term</h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {existingExams.map((ex, i) => (
                  <div key={i} style={{ padding: '6px 12px', backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '20px', fontSize: '0.85rem' }}>
                    <strong>{ex.examName || ex.name}</strong>: {ex.totalMarks || ex.maxMarks} marks
                  </div>
                ))}
              </div>
            </div>
          )}

          {formData.subExams.map((subExam, index) => (
            <div
              key={index}
              style={{
                border: "1px dashed #cbd5e1",
                borderRadius: "10px",
                padding: "16px",
                marginBottom: "16px",
                background: "#f9fafb"
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px", alignItems: "center" }}>
                <strong>Add exam {index + 1}</strong>
                <button
                  type="button"
                  onClick={() => removeSubExam(index)}
                  style={{ color: "#ef4444", background: "none", border: "none", fontSize: "1.4rem", cursor: "pointer" }}
                >
                  ×
                </button>
              </div>

              <div className="addExam__grid addExam__grid--three">
                <div className="addExam__field">
                  <label className="addExam__label">Name</label>
                  <input
                    type="text"
                    value={subExam.name || ""}
                    onChange={e => handleSubExamChange(index, "name", e.target.value)}
                    className="addExam__input"
                    placeholder="Theory / Practical / Oral"
                  />
                </div>

                <div className="addExam__field">
                  <label className="addExam__label">Max Marks</label>
                  <input
                    type="number"
                    value={subExam.maxMarks || ""}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === "") {
                        handleSubExamChange(index, "maxMarks", "");
                        return;
                      }
                      const num = Number(val);
                      const current = Number(subExam.maxMarks) || 0;
                      const projected = subExamsUsedMarks - current + num;
                      if (projected > semesterTotalMarks) {
                        toast.warn(`Cannot exceed remaining marks (${subExamsRemainingMarks})`);
                        return;
                      }
                      handleSubExamChange(index, "maxMarks", num);
                    }}
                    className="addExam__input"
                    min="0"
                    placeholder="50"
                  />
                </div>

                <div className="addExam__field">
                  <label className="addExam__label">Passing Marks</label>
                  <input
                    type="number"
                    value={subExam.passingMarks || ""}
                    onChange={e => handleSubExamChange(index, "passingMarks", e.target.value)}
                    className="addExam__input"
                    min="0"
                    placeholder="17"
                  />
                </div>
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={addSubExam}
            className="addExam__addSubBtn"
            disabled={subExamsRemainingMarks <= 0 && semesterTotalMarks > 0}
          >
            + Add New Exam
          </button>
        </div>


        <div className="addExam__actions">
          <button type="submit" className="addExam__submitBtn" disabled={loading}>
            {loading ? "Creating..." : "Create Exam"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddExam;