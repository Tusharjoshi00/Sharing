import React, { useState, useEffect } from "react";
import "./EditDeleteSemester.css";
import api from '../../../services/api';
import { toast } from 'react-toastify';

const EditDeleteSemester = () => {
  const [semesters, setSemesters] = useState([]);
  const [selectedSemester, setSelectedSemester] = useState(null);
  const [semesterName, setSemesterName] = useState("");
  const [weightage, setWeightage] = useState("");
  const [selectedClasses, setSelectedClasses] = useState([]);
  const [classList, setClassList] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleteMode, setIsDeleteMode] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Fetch semesters + classes
  useEffect(() => {
    const schoolId = sessionStorage.getItem('schoolId') || localStorage.getItem('schoolId');
    if (!schoolId) return;

    // 1. Load classes
    api.get(`/api/classes?schoolId=${schoolId}`)
      .then(res => setClassList(Array.isArray(res.data) ? res.data : (res.data?.data || [])))
      .catch(err => {
        console.error("Failed to load classes", err);
        toast.error("Could not load class list");
      });

    // 2. Load existing semesters
    api.get('/api/semesters')
      .then(res => {
        if (res.data?.success) {
          setSemesters(res.data.data || []);
        }
      })
      .catch(err => {
        console.error("Failed to load semesters", err);
        toast.error("Failed to load semesters list");
      });
  }, []);

  // When user selects a semester to edit/delete
  const handleSelectSemester = (sem) => {
    if (isSubmitting) return;

    setSelectedSemester(sem);
    setSemesterName(sem.term || "");
    setWeightage(sem.weightage?.toString() || "");

    // Convert stored classes (strings) → match with classList objects
    const preSelected = classList.filter(cls => {
      const clsId = cls.baseName || cls.name || cls._id;
      return sem.classes?.includes(clsId);
    }).map(cls => ({
      id: cls.baseName || cls.name || cls._id,
      name: cls.baseName || cls.name || "Unnamed"
    }));

    setSelectedClasses(preSelected);
    setErrors({});
    setIsDeleteMode(false);
    setConfirmDelete(false);
  };

  const toggleClass = (cls) => {
    if (isSubmitting || !selectedSemester) return;

    const identifier = cls.baseName || cls.name || cls._id;
    const displayName = cls.baseName || cls.name || "Unnamed";

    setSelectedClasses(prev => {
      if (prev.some(item => item.id === identifier)) {
        return prev.filter(item => item.id !== identifier);
      }
      return [...prev, { id: identifier, name: displayName }];
    });

    if (errors.classes) setErrors(p => ({ ...p, classes: "" }));
  };

  const removeClass = (idToRemove) => {
    setSelectedClasses(prev => prev.filter(item => item.id !== idToRemove));
  };

  const filteredClasses = classList.filter(cls => {
    const name = (cls.baseName || cls.name || "").toLowerCase();
    return name.includes(searchTerm.toLowerCase());
  });

  const validate = () => {
    const errs = {};
    if (selectedClasses.length === 0) errs.classes = "Select at least one class";
    if (!semesterName.trim()) errs.semesterName = "Term name is required";
    if (!weightage || isNaN(weightage) || +weightage <= 0 || +weightage > 100) {
      errs.weightage = "Enter valid percentage (1–100)";
    }
    return errs;
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!selectedSemester) return;

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);

    const payload = {
      classes: selectedClasses.map(c => c.id),
      term: semesterName.trim(),
      weightage: Number(weightage),
    };

    try {
      const res = await api.put(`/api/semesters/${selectedSemester._id}`, payload);

      if (res.data?.success) {
        toast.success("Semester updated successfully!", { theme: "colored" });

        // Update local list
        setSemesters(prev =>
          prev.map(s => s._id === selectedSemester._id ? res.data.data || s : s)
        );

        // Optional: keep form filled or reset selection
        // setSelectedSemester(null); // ← uncomment if you want to clear form
      } else {
        toast.error(res.data?.message || "Update failed");
      }
    } catch (err) {
      console.error("Update semester error:", err);
      const msg = err.response?.data?.message || "Failed to update semester";
      toast.error(msg);

      if (err.response?.data && typeof err.response.data === 'object') {
        setErrors({
          classes: err.response.data.classes || "",
          semesterName: err.response.data.term || "",
          weightage: err.response.data.weightage || ""
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedSemester || !confirmDelete) return;

    setIsSubmitting(true);

    try {
      const res = await api.delete(`/api/semesters/${selectedSemester._id}`);

      if (res.data?.success) {
        toast.success("Semester deleted successfully!", { theme: "colored" });

        setSemesters(prev => prev.filter(s => s._id !== selectedSemester._id));
        setSelectedSemester(null);
        setConfirmDelete(false);
        setIsDeleteMode(false);
      } else {
        toast.error(res.data?.message || "Delete failed");
      }
    } catch (err) {
      console.error("Delete semester error:", err);
      toast.error(err.response?.data?.message || "Failed to delete semester");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredSemesters = semesters.filter(s =>
    s.term?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="semCm__container">
      <h2 className="semCm__title">Manage Semesters</h2>

      <div className="semCm__card">
        <div className="semCm__cardHeader">Edit / Delete Semester</div>

        <div className="semCm__twoColumnLayout">
          {/* LEFT – Semester List */}
          <div className="semester-list-panel">
            <input
              type="text"
              className="form-input search-input"
              placeholder="Search semester..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              disabled={isSubmitting}
            />

            <div className="semester-list">
              {filteredSemesters.length === 0 ? (
                <div className="no-results">
                  {searchTerm ? "No matching semesters" : "No semesters found"}
                </div>
              ) : (
                filteredSemesters.map(sem => (
                  <div
                    key={sem._id}
                    className={`semester-item ${selectedSemester?._id === sem._id ? 'active' : ''}`}
                    onClick={() => handleSelectSemester(sem)}
                  >
                    <div className="semester-name">{sem.term}</div>
                    <div className="semester-meta">
                      <span>{sem.weightage}%</span>
                      <span className="class-count">({sem.classes?.length || 0} classes)</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* RIGHT – Edit / Delete Form */}
          <div className="semester-edit-panel">
            {selectedSemester ? (
              <form className="semCm__cardBody" onSubmit={handleUpdate}>
                <div className="mode-toggle">
                  <button
                    type="button"
                    className={`mode-btn ${!isDeleteMode ? 'active' : ''}`}
                    onClick={() => { setIsDeleteMode(false); setConfirmDelete(false); }}
                    disabled={isSubmitting}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className={`mode-btn ${isDeleteMode ? 'active danger' : ''}`}
                    onClick={() => setIsDeleteMode(true)}
                    disabled={isSubmitting}
                  >
                    Delete
                  </button>
                </div>

                {isDeleteMode ? (
                  <div className="delete-warning">
                    <p>Are you sure you want to delete <strong>{selectedSemester.term}</strong>?</p>
                    <div className="delete-confirm">
                      <button
                        type="button"
                        className="btn-cancel"
                        onClick={() => {
                          setIsDeleteMode(false);
                          setConfirmDelete(false);
                        }}
                        disabled={isSubmitting}
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        className={`btn-delete ${confirmDelete ? 'pulse' : ''}`}
                        onClick={() => {
                          if (confirmDelete) {
                            handleDelete();
                          } else {
                            setConfirmDelete(true);
                          }
                        }}
                        disabled={isSubmitting}
                      >
                        {confirmDelete ? "Confirm Delete" : "Delete Semester"}
                      </button>
                    </div>
                    {confirmDelete && <p className="delete-hint">Click again to confirm</p>}
                  </div>
                ) : (
                  <>
                    {/* Class Selection */}
                    <div className="form-group">
                      <label className="form-label">Classes <span className="required">*</span></label>

                      <input
                        type="text"
                        className="form-input search-input"
                        placeholder="Search class..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        disabled={isSubmitting}
                      />

                      <div className="dropdown-list">
                        {filteredClasses.length === 0 ? (
                          <div className="no-results">No matching classes</div>
                        ) : (
                          filteredClasses.map(cls => {
                            const id = cls.baseName || cls.name || cls._id;
                            const name = cls.baseName || cls.name || "Unnamed";
                            const isSelected = selectedClasses.some(item => item.id === id);

                            return (
                              <div
                                key={id}
                                className={`class-option ${isSelected ? 'selected' : ''}`}
                                onClick={() => !isSubmitting && toggleClass(cls)}
                              >
                                <input type="checkbox" checked={isSelected} readOnly />
                                <span>{name}</span>
                              </div>
                            );
                          })
                        )}
                      </div>

                      <div className="selected-classes-container">
                        {selectedClasses.length === 0 ? (
                          <div className="no-selection">No classes selected</div>
                        ) : (
                          selectedClasses.map(item => (
                            <div key={item.id} className="class-chip">
                              <input type="checkbox" checked={true} readOnly className="chip-checkbox" />
                              <span className="chip-text">{item.name}</span>
                              <button
                                type="button"
                                className="chip-remove"
                                onClick={() => removeClass(item.id)}
                                disabled={isSubmitting}
                              >
                                ×
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                      {errors.classes && <span className="error-text">{errors.classes}</span>}
                    </div>

                    {/* Name & Weightage */}
                    <div className="form-group">
                      <label className="form-label">Term Name <span className="required">*</span></label>
                      <input
                        type="text"
                        placeholder="e.g. Term 1, Annual Exam"
                        value={semesterName}
                        onChange={e => {
                          setSemesterName(e.target.value);
                          if (errors.semesterName) setErrors(p => ({ ...p, semesterName: "" }));
                        }}
                        className={`form-input ${errors.semesterName ? "input-error" : ""}`}
                        disabled={isSubmitting}
                      />
                      {errors.semesterName && <span className="error-text">{errors.semesterName}</span>}
                    </div>

                    <div className="form-group">
                      <label className="form-label">Weightage (%) <span className="required">*</span></label>
                      <div className="input-with-suffix">
                        <input
                          type="number"
                          min="1"
                          max="100"
                          step="1"
                          value={weightage}
                          onChange={e => {
                            setWeightage(e.target.value);
                            if (errors.weightage) setErrors(p => ({ ...p, weightage: "" }));
                          }}
                          className={`form-input ${errors.weightage ? "input-error" : ""}`}
                          disabled={isSubmitting}
                        />
                        {/* <span className="input-suffix">%</span> */}
                      </div>
                      {errors.weightage && <span className="error-text">{errors.weightage}</span>}
                    </div>

                    <div className="semCm__divider" />

                    <div className="semCm__buttonWrapper">
                      <button
                        type="submit"
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? "Saving..." : "Update Semester"}
                      </button>
                    </div>
                  </>
                )}
              </form>
            ) : (
              <div className="no-selection-placeholder">
                <p>Select a semester from the list to edit or delete</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditDeleteSemester;