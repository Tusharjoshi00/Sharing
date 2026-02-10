import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
// import "./PeriodicTest.css";
export default function PeriodicTest({ isEditMode, selectedClass, updateTabData, initialData }) {
  // Initial defaults (agar backend se data nahi mila to yeh use honge)
  const defaultData = {
    testName: "PT",
    noOfTests: 0,
    reflectiveMarks:10,
    testsForFinalEvaluation: 2,
  };

  const [formData, setFormData] = useState(
    initialData?.periodicTest || defaultData
  );

  // Edit mode mein initialData se pre-fill (parent se aayega)
  useEffect(() => {
    if (isEditMode && initialData?.periodicTest) {
      setFormData(initialData.periodicTest);
    }
  }, [isEditMode, initialData]);

  // Har change pe parent ko batao (ExamSetting mein allSettings update ho jayega)
  // useEffect(() => {
  //   updateTabData("periodicTest", formData);
  // }, [formData, updateTabData]);

  const handleChange = (e) => {
  const { name, value } = e.target;
  setFormData((prev) => {
    const updated = {
      ...prev,
      [name]: name.includes("Marks") || name.includes("Tests") ? Number(value) || 0 : value
    };
    updateTabData("periodicTest", updated);
    return updated;
  });
};

  const handleSubmitValidation = () => {
    if (!formData.testName.trim()) {
      toast.error("Test Name is required");
      return false;
    }
    if (!formData.noOfTests || formData.noOfTests < 1) {
      toast.error("Number of Tests must be at least 1");
      return false;
    }
    if (formData.testsForFinalEvaluation > formData.noOfTests) {
      toast.error("Tests for final evaluation cannot be more than total tests");
      return false;
    }
    return true;
  };

  // Yeh function optional hai agar tab ke andar save button chahiye
  // Warna parent ke "Add/Update Settings" button se save hoga
  const handleLocalSave = () => {
    if (handleSubmitValidation()) {
      toast.success("Periodic Test settings saved locally (will sync on main save)");
    }
  };

  return (
    <div className="form-section periodic-test">
      <div className="form-row">
        <div className="form-group">
          <label>
            Enter Test Name <span className="required"></span>
          </label>
          <input
            type="text"
            name="testName"
            value={formData.testName}
            onChange={handleChange}
            placeholder="e.g. PT / Periodic Test"
            required
          />
        </div>

        <div className="form-group">
          <label>
            Enter No. Of Test <span className="required"></span>
          </label>
          <input
            type="number"
            name="noOfTests"
            min="1"
            max="10"
            value={formData.noOfTests}
            onChange={handleChange}
            placeholder="3"
            required
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>
            Reflective Marks <span className="required"></span>
          </label>
          <input
            type="number"
            name="reflectiveMarks"
            min="0"
            value={formData.reflectiveMarks}
            onChange={handleChange}
            placeholder="0 (if not applicable)"
            required
          />
        </div>

        <div className="form-group">
          <label>
            How Many Test You Want To Include For Final Evaluation
          </label>
          <select
            name="testsForFinalEvaluation"
            value={formData.testsForFinalEvaluation}
            onChange={handleChange}
          >
            <option value="">Select Here</option>
            {[...Array(formData.noOfTests || 1).keys()].map((num) => (
              <option key={num + 1} value={num + 1}>
                {num + 1}
              </option>
            ))}
          </select>
          <small className="helper-text">
            (Cannot be more than total tests: {formData.noOfTests || 0})
          </small>
        </div>
      </div>

      {/* Optional: local save button agar chahiye (warna parent se save hoga) */}
      {/* <div style={{ textAlign: "center", marginTop: 20 }}>
        <button className="btn-secondary" onClick={handleLocalSave}>
          Save Periodic Test
        </button>
      </div> */}
    </div>
  );
}