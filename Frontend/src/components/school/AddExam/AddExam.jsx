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
    subExams: [{ name: "", maxMarks: "", passingMarks: "", originalName: null }]
  });

  const [loading, setLoading] = useState(false);
  const [schoolId, setSchoolId] = useState("");
  const [classList, setClassList] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [sections, setSections] = useState([]);
  const [showExams, setShowExams] = useState(false);

  // States for exams marks calculation
  const [semesterTotalMarks, setSemesterTotalMarks] = useState(0);
  const [existingExams, setExistingExams] = useState([]); // Kept for display if needed, but we'll mostly use form
  const [allExamsForTerm, setAllExamsForTerm] = useState([]); // Store all raw exam docs for updates
  const [subExamsUsedMarks, setSubExamsUsedMarks] = useState(0);
  const [subExamsRemainingMarks, setSubExamsRemainingMarks] = useState(0);

  // New States for requested features
  const [isMultiClass, setIsMultiClass] = useState(false);
  const [selectedClasses, setSelectedClasses] = useState([]);
  const [examSettings, setExamSettings] = useState(null);
  const [coScholasticType, setCoScholasticType] = useState("Grade"); // Grade or Marks


  // Fetch schoolId and initial data
  useEffect(() => {
    const storedSchoolId = sessionStorage.getItem("schoolId");
    if (storedSchoolId) {
      setSchoolId(storedSchoolId);
      fetchClasses(storedSchoolId);
    }
  }, []);

  // Refetch semesters when class changes
  useEffect(() => {
    if (!schoolId || !formData.className) {
      setSemesters([]);
      return;
    }
    fetchSemesters(schoolId, formData.className);
    fetchSemesters(schoolId, formData.className);
    setShowExams(false); // Reset search when class changes

    // Fetch Exam Settings for Passing Percentage logic
    if (formData.className) {
      fetchExamSettings(schoolId, formData.className);
    }
  }, [formData.className, schoolId]);

  const fetchExamSettings = async (sId, cName) => {
    try {
      const res = await api.get(`/api/exam-settings?className=${encodeURIComponent(cName)}&schoolId=${sId}`);
      if (res.data?.success && res.data.data) {
        setExamSettings(res.data.data);
      } else {
        setExamSettings(null);
      }
    } catch (err) {
      console.error("Error fetching exam settings:", err);
    }
  };


  // Fetch semester weightage when class + semester selected
  useEffect(() => {
    if (!schoolId || !formData.className || !formData.semesterName || !formData.areaType) {
      setSemesterTotalMarks(0);
      setExistingExams([]);
      setAllExamsForTerm([]);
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
        const examUrl = `/api/exams/filter?schoolId=${schoolId}&className=${encodeURIComponent(formData.className)}&semesterName=${encodeURIComponent(formData.semesterName)}&areaType=${encodeURIComponent(formData.areaType)}`;
        const examRes = await api.get(examUrl);
        const allFiltered = examRes.data.exams || [];
        setAllExamsForTerm(allFiltered);

        // Group by examName
        const uniqueExams = [];
        const seenNames = new Set();
        allFiltered.forEach(ex => {
          const name = ex.examName || ex.name;
          if (!seenNames.has(name)) {
            uniqueExams.push(ex);
            seenNames.add(name);
          }
        });

        // Populate form with existing exams so user can see/edit them
        if (uniqueExams.length > 0) {
          const loadedSubExams = uniqueExams.map(ex => ({
            name: ex.examName || ex.name,
            maxMarks: ex.totalMarks || ex.maxMarks,
            passingMarks: ex.passingMarks || 0,
            originalName: ex.examName || ex.name // Track original name for updates
          }));

          // Re-order if needed? For now just load.
          setFormData(prev => ({
            ...prev,
            subExams: loadedSubExams
          }));

          // We clear existingExams state so we don't double count or show duplicates
          setExistingExams([]);
        } else {
          setExistingExams([]);
          // Reset to clean state if no exams found
          setFormData(prev => ({
            ...prev,
            subExams: [{ name: "", maxMarks: "", passingMarks: "", originalName: null }]
          }));
        }

      } catch (err) {
        console.error("Could not load details:", err);
        setSemesterTotalMarks(0);
        setExistingExams([]);
      }
    };

    if (showExams) {
      fetchSemesterAndExams();
    }
  }, [schoolId, formData.className, formData.semesterName, formData.areaType, showExams]);

  // Calculate used / remaining marks for exams
  useEffect(() => {
    // Since we loaded existing exams INTO formData.subExams, we calculate solely based on form data
    const newUsed = formData.subExams.reduce((sum, sub) => sum + (Number(sub.maxMarks) || 0), 0);

    setSubExamsUsedMarks(newUsed);
    setSubExamsRemainingMarks(Math.max(0, semesterTotalMarks - newUsed));
  }, [formData.subExams, semesterTotalMarks]);

  const fetchClasses = async (schoolId) => {
    try {
      const response = await api.get(`/api/classes?schoolId=${schoolId}`);
      setClassList(Array.isArray(response.data) ? response.data : (response.data?.data || []));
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
    setFormData(prev => ({ ...prev, className: selectedClass, semesterName: "", areaType: "" }));
    setShowExams(false);

    if (selectedClass) {
      fetchSections(selectedClass);
    } else {
      setSections([]);
    }
  };

  const fetchSubjects = async (className, areaType) => {
    try {
      const response = await api.get(`/api/subjects?schoolId=${schoolId}`);
      const allSubjects = response.data || [];

      const filtered = allSubjects.filter(subject =>
        subject.classes && subject.classes.includes(className) &&
        (!areaType || subject.area === areaType)
      );

      const initializedSubjects = filtered.map(subject => ({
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

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
    if (name === "semesterName" || name === "areaType") {
      setShowExams(false);
    }
  };

  const toggleClassSelection = (cName) => {
    setSelectedClasses(prev => {
      if (prev.includes(cName)) return prev.filter(c => c !== cName);
      return [...prev, cName];
    });
  };


  const handleSearch = async () => {
    if (!formData.className || !formData.semesterName || !formData.areaType) {
      toast.warn("Please select Class, Semester, and Area Type");
      return;
    }
    setLoading(true);
    try {
      await fetchSubjects(formData.className, formData.areaType);
      setShowExams(true);
      toast.success("Settings loaded");
    } catch (err) {
      toast.error("Failed to initialize exam configuration");
    } finally {
      setLoading(false);
    }
  };

  const handleSubExamChange = (index, field, value) => {
    setFormData(prev => {
      const updated = [...prev.subExams];
      updated[index] = { ...updated[index], [field]: value };

      // Auto-calculate passing marks if maxMarks changes
      if (field === "maxMarks") {
        const pct = examSettings?.marksDetails?.passingPercentage || 33;
        const max = Number(value) || 0;
        const passing = Math.ceil((max * pct) / 100);
        updated[index].passingMarks = passing;
      }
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
      subExams: [...prev.subExams, { name: "", maxMarks: "", passingMarks: "", originalName: null }]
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

    e.preventDefault();

    const targetClasses = isMultiClass ? selectedClasses : [formData.className];

    if (targetClasses.length === 0 || !targetClasses[0]) return toast.error("Please select at least one class");
    if (!formData.semesterName) return toast.error("Please select a semester");


    // Validate duplicates ONLY between new entries in the form
    const newNames = formData.subExams.map(s => s.name.toLowerCase().trim());
    const duplicateInNew = newNames.some((name, idx) => newNames.indexOf(name) !== idx);

    if (duplicateInNew) return toast.error("Duplicate exam names in current list");

    // Validate that all exams have names and marks
    const invalid = formData.subExams.some(s => !s.name.trim() || !s.maxMarks);
    if (invalid) return toast.error("All exams must have a name and max marks");

    const subTotal = formData.subExams.reduce((sum, s) => sum + (Number(s.maxMarks) || 0), 0);

    if (subTotal > semesterTotalMarks && semesterTotalMarks > 0) {
      toast.error(`Total marks (${subTotal}) exceeds semester limit (${semesterTotalMarks})`);
      return;
    }

    setLoading(true);

    try {
      const promises = [];
      const usedNames = new Set(); // to track what we have processed

      // Helper to find docs to update
      const findMatchingDocs = (originalName) => {
        return allExamsForTerm.filter(ex =>
          (ex.examName || ex.name) === originalName &&
          ex.schoolId === schoolId &&
          ex.className === formData.className &&
          ex.semesterName === formData.semesterName &&
          ex.areaType === formData.areaType
        );
      };

      // Helper to process a single class
      const processClass = async (cName) => {
        // We need sections for this specific class if we are in multi-mode, 
        // but `sections` state currently holds sections for `formData.className`.
        // So, we need to find sections for `cName` from `classList`.
        const clsObj = classList.find(c => c.baseName === cName || c.name === cName);
        const clsSections = clsObj?.sections || [];

        if (!clsSections.length) return; // Skip if no sections

        for (const subExam of formData.subExams) {
          // Logic to create/update based on subExam...
          // For multi-class, we generally create new exams or update if exists (complex logic).
          // For simplicity and safety, we will focus on creation or simple update.

          // Note: linking co-scholastic type (Grade/Marks)
          const gradeOrMarks = formData.areaType === "Co-Scholastic" ? coScholasticType : "Marks";

          if (subExam.originalName && !isMultiClass) {
            // UPDATE EXISTING (Single Class Mode)
            const matchingDocs = findMatchingDocs(subExam.originalName);
            if (matchingDocs.length > 0) {
              matchingDocs.forEach(doc => {
                const payload = {
                  examName: subExam.name.trim(),
                  totalMarks: Number(subExam.maxMarks),
                  passingMarks: Number(subExam.passingMarks),
                  includeInMarksheet: formData.includeInMarksheet,
                  includeInResult: formData.includeInResult,
                  evaluationType: gradeOrMarks // New Field
                };
                promises.push(api.put(`/api/exams/${doc._id}`, payload));
              });
            } else {
              // Create new for sections
              clsSections.forEach(section => {
                const payload = {
                  schoolId,
                  className: cName,
                  section,
                  semesterName: formData.semesterName,
                  examName: subExam.name.trim(),
                  examType: "Mid-Term", // Default or derived
                  areaType: formData.areaType,
                  includeInMarksheet: formData.includeInMarksheet,
                  includeInResult: formData.includeInResult,
                  hasSubExams: false,
                  totalMarks: Number(subExam.maxMarks) || 0,
                  passingMarks: Number(subExam.passingMarks) || 0,
                  evaluationType: gradeOrMarks
                };
                promises.push(api.post("/api/exams", payload));
              });
            }
          } else {
            // CREATE NEW (Multi or Single)
            clsSections.forEach(section => {
              const payload = {
                schoolId,
                className: cName,
                section,
                semesterName: formData.semesterName,
                examName: subExam.name.trim(),
                examType: "Mid-Term",
                areaType: formData.areaType,
                includeInMarksheet: formData.includeInMarksheet,
                includeInResult: formData.includeInResult,
                hasSubExams: false,
                totalMarks: Number(subExam.maxMarks) || 0,
                passingMarks: Number(subExam.passingMarks) || 0,
                evaluationType: gradeOrMarks
              };
              promises.push(api.post("/api/exams", payload));
            });
          }
        }
      };

      for (const cName of targetClasses) {
        await processClass(cName);
      }


      await Promise.all(promises);
      toast.success("Exams updated/created successfully!");

      // Refresh to reload proper IDs/state
      handleSearch();

    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Server error while saving exams");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="addExam__container">
      <ToastContainer position="top-right" autoClose={4000} />

      <div className="addExam__header">
        <h1 className="addExam__title">Manage Exams</h1>
        <p className="addExam__subtitle">Configure and update exam details for the semester</p>
      </div>

      <form onSubmit={handleSubmit} className="addExam__form">
        {/* Basic Information */}
        <div className="addExam__card">
          <div className="addExam__cardTitle">Basic Information</div>
          <div className="addExam__grid">
            <div className="addExam__field">
              <label className="addExam__label">Class <span className="addExam__required">*</span></label>

              <div style={{ marginBottom: '8px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 'bold', color: '#2563eb' }}>
                  <input
                    type="checkbox"
                    checked={isMultiClass}
                    onChange={(e) => {
                      setIsMultiClass(e.target.checked);
                      if (!e.target.checked) setSelectedClasses([]); // Reset on uncheck
                      else if (formData.className) setSelectedClasses([formData.className]);
                    }}
                  />
                  Select Multiple Classes
                </label>
              </div>

              {!isMultiClass ? (
                <>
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
                </>
              ) : (
                <div style={{ border: '1px solid #ddd', padding: '10px', borderRadius: '4px', maxHeight: '150px', overflowY: 'auto', background: 'white' }}>
                  {classList.map(c => (
                    <label key={c._id || c.baseName} style={{ display: 'flex', gap: '8px', padding: '4px 0', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={selectedClasses.includes(c.baseName || c.name)}
                        onChange={() => toggleClassSelection(c.baseName || c.name)}
                      />
                      {c.baseName || c.name}
                    </label>
                  ))}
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

            {formData.areaType === "Co-Scholastic" && (
              <div className="addExam__field">
                <label className="addExam__label">Evaluation Type</label>
                <div style={{ display: 'flex', gap: '20px', marginTop: '8px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="coScholasticType"
                      value="Grade"
                      checked={coScholasticType === "Grade"}
                      onChange={(e) => setCoScholasticType(e.target.value)}
                    />
                    Grade
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="coScholasticType"
                      value="Marks"
                      checked={coScholasticType === "Marks"}
                      onChange={(e) => setCoScholasticType(e.target.value)}
                    />
                    Marks
                  </label>
                </div>
              </div>
            )}


            <div className="addExam__field" style={{ display: 'flex', alignItems: 'flex-end' }}>
              <button
                type="button"
                onClick={handleSearch}
                className="addExam__searchBtn"
                disabled={loading}
              >
                {loading ? "Searching..." : "Search / Load"}
              </button>
            </div>

            <div style={{ marginTop: '24px', paddingTop: '20px', borderTop: '1px dashed #e2e8f0', gridColumn: '1 / -1' }}>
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
        {showExams && (
          <>
            <div className="addExam__card">
              <div className="addExam__cardTitle">
                Exams for {formData.areaType}
                {subjects.length > 0 && (
                  <div style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 'normal', marginTop: '4px' }}>
                    Targets: {subjects.map(s => s.name).join(', ')}
                  </div>
                )}
              </div>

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

              {/* Form Repeater */}
              {formData.subExams.map((subExam, index) => (
                <div
                  key={index}
                  style={{
                    border: "1px dashed #cbd5e1",
                    borderRadius: "10px",
                    padding: "16px",
                    marginBottom: "16px",
                    background: subExam.originalName ? "#f0f9ff" : "#f9fafb"
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px", alignItems: "center" }}>
                    <strong>{subExam.originalName ? `Edit Exam: ${subExam.originalName}` : `Add New Exam ${index + 1}`}</strong>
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

                          // Correct logic: Total Used - Current Item's contribution + New Contribution
                          // But subExamsUsedMarks is slightly delayed because it's a useEffect.
                          // It's safer to not strictly block typing, just warn on save, 
                          // Or calculate live against other items.
                          // Here we do a loose check:
                          const otherItemsTotal = formData.subExams.reduce((acc, item, idx) => idx === index ? acc : acc + (Number(item.maxMarks) || 0), 0);

                          if (otherItemsTotal + num > semesterTotalMarks && semesterTotalMarks > 0) {
                            toast.warning("Exceeds total semester weightage");
                            // We allow it but warn, or block. Let's block.
                            // Actually, let's allow typing, user might fix other fields.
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
                {loading ? "Saving..." : "Save Configuration"}
              </button>
            </div>
          </>
        )}
      </form>
    </div>
  );
};

export default AddExam;