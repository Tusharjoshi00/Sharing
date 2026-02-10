import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
// import "./HeaderDetails.css";

export default function HeaderDetails({ isEditMode, selectedClass, updateTabData, initialData }) {
  const defaultData = {
    headerLine1: "",
    headerLine2: "",
    headerLine3: "",
    applySchoolHeader: "Yes",
    showStudentImage: "Yes",
    allowExamFullName: "No",
  };

  const [formData, setFormData] = useState(
    initialData?.headerDetails || defaultData
  );

  useEffect(() => {
    if (isEditMode && initialData?.headerDetails) {
      setFormData(initialData.headerDetails);
    }
  }, [isEditMode, initialData]);

  // useEffect(() => {
  //   if (updateTabData) {
  //     updateTabData("headerDetails", formData);
  //   }
  // }, [formData, updateTabData]);

  // Example HeaderDetails
const handleInputChange = (e) => {
  const { name, value } = e.target;
  setFormData((prev) => {
    const updated = { ...prev, [name]: value };
    updateTabData("headerDetails", updated); // direct call – ab safe hai
    return updated;
  });
};

  const validateForm = () => {
    if (!formData.headerLine1.trim()) {
      toast.error("Marksheet Header Line 1 is required");
      return false;
    }
    if (!["Yes", "No"].includes(formData.applySchoolHeader)) {
      toast.error("Apply School Header selection is required");
      return false;
    }
    if (!["Yes", "No"].includes(formData.showStudentImage)) {
      toast.error("Show Student Image selection is required");
      return false;
    }
    return true;
  };

  return (
    <div className="form-section header-details">
      <div className="form-row">
        <div className="form-group">
          <label>
            Marksheet Header Line 1 <span className="required"></span>
          </label>
          <input
            type="text"
            name="headerLine1"
            value={formData.headerLine1}
            onChange={handleInputChange}
            placeholder="e.g. Central Academy Senior Secondary School"
            required
          />
        </div>

        <div className="form-group">
          <label>Marksheet Header Line 2</label>
          <input
            type="text"
            name="headerLine2"
            value={formData.headerLine2}
            onChange={handleInputChange}
            placeholder="e.g. Affiliated to CBSE"
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Marksheet Header Line 3</label>
          <input
            type="text"
            name="headerLine3"
            value={formData.headerLine3}
            onChange={handleInputChange}
            placeholder="e.g. Session 2025-26"
          />
        </div>

        <div className="form-group">
          <label>
            Apply School Header In Marksheet <span className="required"></span>
          </label>
          <div className="radio-group">
            <label>
              <input
                type="radio"
                name="applySchoolHeader"
                value="Yes"
                checked={formData.applySchoolHeader === "Yes"}
                onChange={handleInputChange}
              />
              Yes
            </label>
            <label>
              <input
                type="radio"
                name="applySchoolHeader"
                value="No"
                checked={formData.applySchoolHeader === "No"}
                onChange={handleInputChange}
              />
              No
            </label>
          </div>
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>
            Show Student Image <span className="required"></span>
          </label>
          <div className="radio-group">
            <label>
              <input
                type="radio"
                name="showStudentImage"
                value="Yes"
                checked={formData.showStudentImage === "Yes"}
                onChange={handleInputChange}
              />
              Yes
            </label>
            <label>
              <input
                type="radio"
                name="showStudentImage"
                value="No"
                checked={formData.showStudentImage === "No"}
                onChange={handleInputChange}
              />
              No
            </label>
          </div>
        </div>

        <div className="form-group">
          <label>Allow Exam Full Name In Marksheet</label>
          <div className="radio-group">
            <label>
              <input
                type="radio"
                name="allowExamFullName"
                value="Yes"
                checked={formData.allowExamFullName === "Yes"}
                onChange={handleInputChange}
              />
              Yes
            </label>
            <label>
              <input
                type="radio"
                name="allowExamFullName"
                value="No"
                checked={formData.allowExamFullName === "No"}
                onChange={handleInputChange}
              />
              No
            </label>
          </div>
        </div>
      </div>

      {/* Optional: Agar tab ke andar save button chahiye to */}
      {/* <div style={{ textAlign: "center", marginTop: 24 }}>
        <button className="btn-primary" onClick={() => {
          if (validateForm()) {
            toast.success("Header details saved locally (will sync on main save)");
          }
        }}>
          Save Header Details
        </button>
      </div> */}
    </div>
  );
}