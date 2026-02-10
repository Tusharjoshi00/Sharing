import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import "./SignatureDetails.css"
export default function SignatureDetails({ isEditMode, selectedClass, updateTabData, initialData }) {
  const [teacher, setTeacher] = useState(
    initialData?.signatureDetails?.teacher || {
      rank: "1",
      signName: "",
      className: "",
      type: "Manual",
      fileName: "",
      alignment: "Left",
    }
  );

  const [others, setOthers] = useState(
    initialData?.signatureDetails?.others || [
      { id: 1, rank: "2", signName: "", type: "Manual", fileName: "", alignment: "Left" },
      { id: 2, rank: "3", signName: "", type: "Manual", fileName: "", alignment: "Left" },
      { id: 3, rank: "4", signName: "", type: "Manual", fileName: "", alignment: "Left" },
    ]
  );

  // Edit mode mein backend se load hone par pre-fill
  useEffect(() => {
    if (isEditMode && initialData?.signatureDetails) {
      setTeacher(initialData.signatureDetails.teacher || teacher);
      setOthers(initialData.signatureDetails.others || others);
    }
  }, [isEditMode, initialData]);

  // Har change pe parent (ExamSetting) ko pura data bhej do
  // useEffect(() => {
  //   if (updateTabData) {
  //     updateTabData("signatureDetails", {
  //       teacher,
  //       others,
  //     });
  //   }
  // }, [teacher, others, updateTabData]);

  // Check if any signature uses Image (for conditional header)
  const hasAnyImage =
    teacher.type === "Image" ||
    others.some((sig) => sig.type === "Image");

  const handleTeacherChange = (field, value) => {
    setTeacher((prev) => {
      const updated = { ...prev, [field]: value };
      updateTabData("signatureDetails", { teacher: updated, others });
      return updated;
    });
  };



  const handleTeacherFile = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        toast.error("Only image files are allowed");
        return;
      }

      const fileName = file.name;

      setTeacher((prev) => {
        const updatedTeacher = { ...prev, fileName };

        // Direct parent sync – pura teacher object bhej do
        updateTabData("signatureDetails", {
          teacher: updatedTeacher,
          others
        });

        return updatedTeacher;
      });

    }
  };

  const handleOtherChange = (id, field, value) => {
  setOthers((prev) => {
    const updatedOthers = prev.map((item) =>
      item.id === id ? { ...item, [field]: value } : item
    );

    // Direct parent sync – pura others array bhej do
    updateTabData("signatureDetails", {
      teacher,
      others: updatedOthers
    });

    return updatedOthers;
  });
};

  const handleOtherFile = (id, e) => {
  const file = e.target.files[0];
  if (file) {
    if (!file.type.startsWith("image/")) {
      toast.error("Only image files are allowed");
      return;
    }

    const fileName = file.name;

    setOthers((prev) => {
      const updatedOthers = prev.map((item) =>
        item.id === id ? { ...item, fileName } : item
      );

      // Direct parent sync
      updateTabData("signatureDetails", {
        teacher,
        others: updatedOthers
      });

      return updatedOthers;
    });

    // Note: Real file upload backend pe save button ke time
  }
};

  // Optional: local validation (parent ke main save button pe bhi chal sakta hai)
  const validateForm = () => {
    // Teacher validation
    if (!teacher.rank || teacher.rank < 1) {
      toast.error("Class Teacher Rank is required and must be 1 or higher");
      return false;
    }
    if (!teacher.signName.trim()) {
      toast.error("Class Teacher Sign. Name is required");
      return false;
    }
    if (!teacher.type) {
      toast.error("Class Teacher Type (Manual/Image) is required");
      return false;
    }

    // Others validation
    for (const sig of others) {
      if (!sig.rank || sig.rank < 1) {
        toast.error(`Other Signature Rank (ID ${sig.id}) is required`);
        return false;
      }
      if (!sig.signName.trim()) {
        toast.error(`Other Signature Name (Rank ${sig.rank}) is required`);
        return false;
      }
      if (sig.type === "Image" && !sig.fileName) {
        toast.error(`Image file is required for signature with rank ${sig.rank}`);
        return false;
      }
    }
    return true;
  };

  return (
    <div className="form-section signature-section">
      <h4 className="section-title">Class Teacher Signature Details</h4>

      <div className="signature-form-row header-row">
        <div className="field-header rank-header">Rank</div>
        <div className="field-header name-header">Sign. Name</div>
        <div className="field-header class-header">Class Name</div>
        <div className="field-header type-header">Type</div>
        {hasAnyImage && <div className="field-header upload-header">Signature Image</div>}
        <div className="field-header alignment-header">Alignment</div>
      </div>

      <div className="signature-form-row">
        <div className="field rank">
          <input
            type="number"
            min="1"
            value={teacher.rank}
            onChange={(e) => handleTeacherChange("rank", e.target.value)}
            placeholder="1"
          />
        </div>
        <div className="field sign-name">
          <input
            type="text"
            value={teacher.signName}
            onChange={(e) => handleTeacherChange("signName", e.target.value)}
            placeholder="e.g. Mrs. Anjali Sharma"
          />
        </div>
        <div className="field class-name">
          <input
            type="text"
            value={teacher.className}
            onChange={(e) => handleTeacherChange("className", e.target.value)}
            placeholder="e.g. 6-A / All"
          />
        </div>
        <div className="field type">
          <div className="radio-group">
            <label>
              <input
                type="radio"
                name="teacher-type"
                value="Manual"
                checked={teacher.type === "Manual"}
                onChange={() => handleTeacherChange("type", "Manual")}
              />
              Manual
            </label>
            <label>
              <input
                type="radio"
                name="teacher-type"
                value="Image"
                checked={teacher.type === "Image"}
                onChange={() => handleTeacherChange("type", "Image")}
              />
              Image
            </label>
          </div>
        </div>

        {teacher.type === "Image" && (
          <div className="field upload">
            <div className="file-input-wrapper">
              <label className="file-btn">
                Choose Image
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleTeacherFile}
                  hidden
                />
              </label>
              <span className="file-info">
                {teacher.fileName || "No file selected"}
              </span>
            </div>
          </div>
        )}

        <div className="field alignment">
          <div className="radio-group">
            <label>
              <input
                type="radio"
                name="teacher-align"
                value="Left"
                checked={teacher.alignment === "Left"}
                onChange={() => handleTeacherChange("alignment", "Left")}
              />
              Left
            </label>
            <label>
              <input
                type="radio"
                name="teacher-align"
                value="Center"
                checked={teacher.alignment === "Center"}
                onChange={() => handleTeacherChange("alignment", "Center")}
              />
              Center
            </label>
            <label>
              <input
                type="radio"
                name="teacher-align"
                value="Right"
                checked={teacher.alignment === "Right"}
                onChange={() => handleTeacherChange("alignment", "Right")}
              />
              Right
            </label>
          </div>
        </div>
      </div>

      <h4 className="section-title">Other Signature Details</h4>

      <div className="signature-form-row header-row">
        <div className="field-header rank-header">Rank</div>
        <div className="field-header name-header">Sign. Name</div>
        <div className="field-header type-header">Type</div>
        {hasAnyImage && <div className="field-header upload-header">Signature Image</div>}
        <div className="field-header alignment-header">Alignment</div>
      </div>

      {others.map((sig) => (
        <div key={sig.id} className="signature-form-row">
          <div className="field rank">
            <input
              type="number"
              min="1"
              value={sig.rank}
              onChange={(e) => handleOtherChange(sig.id, "rank", e.target.value)}
            />
          </div>
          <div className="field sign-name">
            <input
              type="text"
              value={sig.signName}
              onChange={(e) => handleOtherChange(sig.id, "signName", e.target.value)}
              placeholder="e.g. Dr. Rajesh Kumar"
            />
          </div>
          <div className="field type">
            <div className="radio-group">
              <label>
                <input
                  type="radio"
                  name={`type-${sig.id}`}
                  value="Manual"
                  checked={sig.type === "Manual"}
                  onChange={() => handleOtherChange(sig.id, "type", "Manual")}
                />
                Manual
              </label>
              <label>
                <input
                  type="radio"
                  name={`type-${sig.id}`}
                  value="Image"
                  checked={sig.type === "Image"}
                  onChange={() => handleOtherChange(sig.id, "type", "Image")}
                />
                Image
              </label>
            </div>
          </div>

          {sig.type === "Image" && (
            <div className="field upload">
              <div className="file-input-wrapper">
                <label className="file-btn">
                  Choose Image
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleOtherFile(sig.id, e)}
                    hidden
                  />
                </label>
                <span className="file-info">
                  {sig.fileName || "No file selected"}
                </span>
              </div>
            </div>
          )}

          <div className="field alignment">
            <div className="radio-group">
              <label>
                <input
                  type="radio"
                  name={`align-${sig.id}`}
                  value="Left"
                  checked={sig.alignment === "Left"}
                  onChange={() => handleOtherChange(sig.id, "alignment", "Left")}
                />
                Left
              </label>
              <label>
                <input
                  type="radio"
                  name={`align-${sig.id}`}
                  value="Center"
                  checked={sig.alignment === "Center"}
                  onChange={() => handleOtherChange(sig.id, "alignment", "Center")}
                />
                Center
              </label>
              <label>
                <input
                  type="radio"
                  name={`align-${sig.id}`}
                  value="Right"
                  checked={sig.alignment === "Right"}
                  onChange={() => handleOtherChange(sig.id, "alignment", "Right")}
                />
                Right
              </label>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}