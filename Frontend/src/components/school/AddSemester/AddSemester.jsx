import React, { useState, useEffect } from "react";
import "./AddSemester.css";
import api from '../../../services/api';
import { toast } from 'react-toastify'; // ← added

const AddSemester = () => {
  const [selectedClasses, setSelectedClasses] = useState([]);
  const [semesterName, setSemesterName] = useState("");
  const [weightage, setWeightage] = useState("");
  const [errors, setErrors] = useState({});
  const [classList, setClassList] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch classes
  useEffect(() => {
    const schoolId = sessionStorage.getItem('schoolId') || localStorage.getItem('schoolId');
    if (!schoolId) {
      console.warn("School ID not found in storage");
      return;
    }

    api.get(`/api/classes?schoolId=${schoolId}`)
      .then(res => setClassList(Array.isArray(res.data) ? res.data : (res.data?.data || [])))
      .catch(err => {
        console.error("Failed to load classes:", err);
        toast.error("Failed to load class list. Please try again.", {
          position: "top-right",
          autoClose: 5000,
        });
      });
  }, []);

  const toggleClass = (cls) => {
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
    if (selectedClasses.length === 0) errs.classes = "Please select at least one class";
    if (!semesterName.trim()) errs.semesterName = "Term name is required";
    if (!weightage || isNaN(weightage) || +weightage <= 0 || +weightage > 100) {
      errs.weightage = "Enter valid marks (1–100)";
    }
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    setErrors({});

    const payload = {
      classes: selectedClasses.map(c => c.id),
      term: semesterName.trim().replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()),
      weightage: Number(weightage),
    };

    try {
      const res = await api.post('/api/semesters', payload);

      if (res.data?.success) {
        // Success toast (green + nice animation)
        toast.success("Semester added successfully!", {
          position: "top-right",
          autoClose: 4000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
          theme: "colored",
        });

        // Reset form
        setSelectedClasses([]);
        setSemesterName("");
        setWeightage("");
        setSearchTerm("");
        setErrors({});
      } else {
        toast.error(res.data?.message || "Failed to add semester", {
          position: "top-right",
          autoClose: 5000,
        });
      }
    } catch (err) {
      console.error("API Error:", err);

      const backendErrors = err.response?.data;
      let errorMessage = "Failed to add semester. Please try again.";

      if (backendErrors && typeof backendErrors === 'object') {
        setErrors({
          classes: backendErrors.classes || "",
          semesterName: backendErrors.term || "",
          weightage: backendErrors.weightage || ""
        });
        errorMessage = backendErrors.message || errorMessage;
      }

      toast.error(errorMessage, {
        position: "top-right",
        autoClose: 6000,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="semCm__container">
      <h2 className="semCm__title">Add Semester</h2>

      <div className="semCm__card">
        <div className="semCm__cardHeader">Add Semester</div>

        <form className="semCm__cardBody" onSubmit={handleSubmit}>
          {/* Class Selection - Dropdown + Chips */}
          <div className="form-group">
            <label className="form-label">
              Select Class(es) <span className="required">*</span>
            </label>

            <input
              type="text"
              className="form-input search-input"
              placeholder="Search class..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              disabled={isSubmitting}
            />

            <div className="dropdown-list">
              {filteredClasses.length === 0 ? (
                <div className="no-results">
                  {searchTerm ? "No matching classes found" : "No classes available"}
                </div>
              ) : (
                filteredClasses.map((cls) => {
                  const id = cls.baseName || cls.name || cls._id;
                  const name = cls.baseName || cls.name || "Unnamed";
                  const isSelected = selectedClasses.some(item => item.id === id);

                  return (
                    <div
                      key={id}
                      className={`class-option ${isSelected ? 'selected' : ''}`}
                      onClick={() => !isSubmitting && toggleClass(cls)}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        readOnly
                      />
                      <span>{name}</span>
                    </div>
                  );
                })
              )}
            </div>

            {/* Selected classes as small containers/chips */}
            <div className="selected-classes-container">
              {selectedClasses.length === 0 ? (
                <div className="no-selection">No classes selected</div>
              ) : (
                selectedClasses.map((item) => (
                  <div key={item.id} className="class-chip">
                    <input
                      type="checkbox"
                      checked={true}
                      readOnly
                      className="chip-checkbox"
                    />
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

          {/* Semester Name */}
          <div className="form-group">
            <label htmlFor="semesterName" className="form-label">
              Semester / Term Name <span className="required">*</span>
            </label>
            <input
              id="semesterName"
              type="text"
              placeholder="e.g. Term 1, Half Yearly"
              value={semesterName}
              onChange={(e) => {
                setSemesterName(e.target.value);
                if (errors.semesterName) setErrors(p => ({ ...p, semesterName: "" }));
              }}
              className={`form-input ${errors.semesterName ? "input-error" : ""}`}
              disabled={isSubmitting}
            />
            {errors.semesterName && <span className="error-text">{errors.semesterName}</span>}
          </div>

          {/* Weightage */}
          <div className="form-group">
            <label htmlFor="weightage" className="form-label">
              Maximum Marks (MM) <span className="required">*</span>
            </label>
            <div className="input-with-suffix">
              <input
                id="weightage"
                type="number"
                min="1"
                max="100"
                step="1"
                placeholder="e.g. 40"
                value={weightage}
                onChange={(e) => {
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
              {isSubmitting ? (
                <>Saving...</>
              ) : (
                <>
                  <span className="plus">+</span> Submit Now
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddSemester;