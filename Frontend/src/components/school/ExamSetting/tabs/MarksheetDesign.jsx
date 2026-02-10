import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";

export default function MarksheetDesign({ isEditMode, selectedClass, updateTabData, initialData }) {
  const defaultDesign = {
    // Marksheet Format
    marksheetFormat: "Standard",

    // Student Profile
    studentFontSize: "13",
    studentFontWeight: "Bold",

    // Table Header
    headerFontSize: "14",
    headerFontWeight: "Bold",
    tableHeaderColor: "#0000ff", // blue square
    headerFontColor: "#000000",  // black square

    // Subject Column
    subjectFontSize: "12",
    subjectFontWeight: "Normal",

    // Marks Column
    marksFontSize: "14",
    marksFontWeight: "Bold",
  };

  const [design, setDesign] = useState(
    initialData?.marksheetDesign || defaultDesign
  );

  // Edit mode mein backend se load hone par pre-fill
  useEffect(() => {
    if (isEditMode && initialData?.marksheetDesign) {
      setDesign(initialData.marksheetDesign);
    }
  }, [isEditMode, initialData]);

  // Har change pe parent (ExamSetting) ko pura data bhej do
  // useEffect(() => {
  //   if (updateTabData) {
  //     updateTabData("marksheetDesign", design);
  //   }
  // }, [design, updateTabData]);

  const handleChange = (field, value) => {
    setDesign((prev) => {
      const updated = { ...prev, [field]: value };
      updateTabData("marksheetDesign", updated);
      return updated;
    });
  };

  // Optional: local validation (parent ke main save button pe bhi chal sakta hai)
  const validateForm = () => {
    // Basic checks (font sizes reasonable range mein hona chahiye)
    const sizes = [
      design.studentFontSize,
      design.headerFontSize,
      design.subjectFontSize,
      design.marksFontSize,
    ];

    const invalidSize = sizes.find(s => !s || Number(s) < 8 || Number(s) > 24);
    if (invalidSize) {
      toast.error("Font sizes must be between 8 and 24");
      return false;
    }

    return true;
  };

  return (
    <div className="form-section marksheet-design">
      {/* Marksheet Format Selection */}
      <div className="design-card" style={{ marginBottom: '24px', background: '#f0f9ff', border: '2px solid #3b82f6' }}>
        <h4 className="section-title" style={{ color: '#1e40af' }}>Marksheet Format</h4>
        <div className="form-row">
          <div className="form-group" style={{ width: '100%' }}>
            <label style={{ fontWeight: 600, marginBottom: '12px', display: 'block' }}>
              Select Marksheet Layout <span className="required"></span>
            </label>
            <div className="radio-group" style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
              <label style={{
                padding: '12px 20px',
                border: design.marksheetFormat === "Standard" ? '2px solid #3b82f6' : '2px solid #d1d5db',
                borderRadius: '8px',
                background: design.marksheetFormat === "Standard" ? '#eff6ff' : 'white',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.2s'
              }}>
                <input
                  type="radio"
                  name="marksheet-format"
                  value="Standard"
                  checked={design.marksheetFormat === "Standard"}
                  onChange={() => handleChange("marksheetFormat", "Standard")}
                  style={{ cursor: 'pointer' }}
                />
                <div>
                  <strong>Standard Format</strong>
                  <p style={{ margin: '4px 0 0 0', fontSize: '0.85rem', color: '#6b7280' }}>
                    Simple subject-wise marks table grouped by area type
                  </p>
                </div>
              </label>

              <label style={{
                padding: '12px 20px',
                border: design.marksheetFormat === "Complex" ? '2px solid #3b82f6' : '2px solid #d1d5db',
                borderRadius: '8px',
                background: design.marksheetFormat === "Complex" ? '#eff6ff' : 'white',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.2s'
              }}>
                <input
                  type="radio"
                  name="marksheet-format"
                  value="Complex"
                  checked={design.marksheetFormat === "Complex"}
                  onChange={() => handleChange("marksheetFormat", "Complex")}
                  style={{ cursor: 'pointer' }}
                />
                <div>
                  <strong>Complex Format (Multi-Term)</strong>
                  <p style={{ margin: '4px 0 0 0', fontSize: '0.85rem', color: '#6b7280' }}>
                    Advanced table with multiple terms, sub-exams, and co-scholastic grid
                  </p>
                </div>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Student Profile */}
      <div className="design-card">
        <h4 className="section-title">Student Profile</h4>
        <div className="form-row">
          <div className="form-group">
            <label>Font Size <span className="required"></span></label>
            <input
              type="number"
              min="8"
              max="24"
              value={design.studentFontSize}
              onChange={(e) => handleChange("studentFontSize", e.target.value)}
              placeholder="13"
            />
          </div>

          <div className="form-group">
            <label>Font Weight <span className="required"></span></label>
            <div className="radio-group">
              <label>
                <input
                  type="radio"
                  name="student-weight"
                  value="Bold"
                  checked={design.studentFontWeight === "Bold"}
                  onChange={() => handleChange("studentFontWeight", "Bold")}
                />
                Bold
              </label>
              <label>
                <input
                  type="radio"
                  name="student-weight"
                  value="Normal"
                  checked={design.studentFontWeight === "Normal"}
                  onChange={() => handleChange("studentFontWeight", "Normal")}
                />
                Normal
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Table Header */}
      <div className="design-card">
        <h4 className="section-title">Table Header</h4>
        <div className="form-row">
          <div className="form-group">
            <label>Font Size <span className="required"></span></label>
            <input
              type="number"
              min="8"
              max="24"
              value={design.headerFontSize}
              onChange={(e) => handleChange("headerFontSize", e.target.value)}
              placeholder="14"
            />
          </div>

          <div className="form-group">
            <label>Font Weight <span className="required"></span></label>
            <div className="radio-group">
              <label>
                <input
                  type="radio"
                  name="header-weight"
                  value="Bold"
                  checked={design.headerFontWeight === "Bold"}
                  onChange={() => handleChange("headerFontWeight", "Bold")}
                />
                Bold
              </label>
              <label>
                <input
                  type="radio"
                  name="header-weight"
                  value="Normal"
                  checked={design.headerFontWeight === "Normal"}
                  onChange={() => handleChange("headerFontWeight", "Normal")}
                />
                Normal
              </label>
            </div>
          </div>
        </div>

        <div className="form-row color-row">
          <div className="form-group color-group">
            <label>Table Header Color <span className="required"></span></label>
            <div className="color-preview-wrapper">
              <input
                type="color"
                value={design.tableHeaderColor}
                onChange={(e) => handleChange("tableHeaderColor", e.target.value)}
              />
              <div
                className="color-preview"
                style={{ backgroundColor: design.tableHeaderColor }}
              ></div>
            </div>
          </div>

          <div className="form-group color-group">
            <label>Header Font Color <span className="required"></span></label>
            <div className="color-preview-wrapper">
              <input
                type="color"
                value={design.headerFontColor}
                onChange={(e) => handleChange("headerFontColor", e.target.value)}
              />
              <div
                className="color-preview"
                style={{ backgroundColor: design.headerFontColor }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* Subject Column */}
      <div className="design-card">
        <h4 className="section-title">Subject Column</h4>
        <div className="form-row">
          <div className="form-group">
            <label>Font Size <span className="required"></span></label>
            <input
              type="number"
              min="8"
              max="24"
              value={design.subjectFontSize}
              onChange={(e) => handleChange("subjectFontSize", e.target.value)}
              placeholder="12"
            />
          </div>

          <div className="form-group">
            <label>Font Weight <span className="required"></span></label>
            <div className="radio-group">
              <label>
                <input
                  type="radio"
                  name="subject-weight"
                  value="Bold"
                  checked={design.subjectFontWeight === "Bold"}
                  onChange={() => handleChange("subjectFontWeight", "Bold")}
                />
                Bold
              </label>
              <label>
                <input
                  type="radio"
                  name="subject-weight"
                  value="Normal"
                  checked={design.subjectFontWeight === "Normal"}
                  onChange={() => handleChange("subjectFontWeight", "Normal")}
                />
                Normal
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Marks Column */}
      <div className="design-card">
        <h4 className="section-title">Marks Column</h4>
        <div className="form-row">
          <div className="form-group">
            <label>Font Size <span className="required"></span></label>
            <input
              type="number"
              min="8"
              max="24"
              value={design.marksFontSize}
              onChange={(e) => handleChange("marksFontSize", e.target.value)}
              placeholder="14"
            />
          </div>

          <div className="form-group">
            <label>Font Weight <span className="required"></span></label>
            <div className="radio-group">
              <label>
                <input
                  type="radio"
                  name="marks-weight"
                  value="Bold"
                  checked={design.marksFontWeight === "Bold"}
                  onChange={() => handleChange("marksFontWeight", "Bold")}
                />
                Bold
              </label>
              <label>
                <input
                  type="radio"
                  name="marks-weight"
                  value="Normal"
                  checked={design.marksFontWeight === "Normal"}
                  onChange={() => handleChange("marksFontWeight", "Normal")}
                />
                Normal
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}