import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
// import "./OtherFieldDetails.css"
export default function OtherFieldDetails({ isEditMode, selectedClass, updateTabData, initialData }) {
  const [showOtherValue, setShowOtherValue] = useState("No");

  const defaultRows = [
    {
      id: 1,
      selected: false,
      name: "REMARK",
      rank: "1",
      label: "REMARK",
      basis: "ERP",
      value: "",
    },
    {
      id: 2,
      selected: false,
      name: "RESULT",
      rank: "2",
      label: "RESULT",
      basis: "ERP",
      value: "",
    },
    {
      id: 3,
      selected: false,
      name: "RANK",
      rank: "3",
      label: "RANK",
      basis: "ERP",
      value: "",
    },
    {
      id: 4,
      selected: false,
      name: "PROMOTION",
      rank: "4",
      label: "PROMOTION",
      basis: "ERP",
      value: "",
    },
    {
      id: 5,
      selected: false,
      name: "NOTE",
      rank: "5",
      label: "NOTE",
      basis: "Manual",
      value: "",
    },
    {
      id: 6,
      selected: false,
      name: "ATTENDANCE (Last Term Only)",
      rank: "6",
      label: "ATTENDANCE",
      basis: "ERP",
      value: "",
    },
  ];

  const [otherValues, setOtherValues] = useState(
    initialData?.otherFieldDetails?.values || defaultRows
  );

  // Edit mode mein backend se load hone par pre-fill
  useEffect(() => {
    if (isEditMode && initialData?.otherFieldDetails) {
      setShowOtherValue(initialData.otherFieldDetails.showOtherValue ? "Yes" : "No");
      setOtherValues(initialData.otherFieldDetails.values || defaultRows);
    }
  }, [isEditMode, initialData]);

  // Har change pe parent (ExamSetting) ko pura data bhej do
  // useEffect(() => {
  //   if (updateTabData) {
  //     updateTabData("otherFieldDetails", {
  //       showOtherValue: showOtherValue === "Yes",
  //       values: otherValues,
  //     });
  //   }
  // }, [showOtherValue, otherValues, updateTabData]);

  const handleShowChange = (e) => {
  const value = e.target.value;
  
  setShowOtherValue(value);

  // Direct parent sync – pura updated object bhej do
  updateTabData("otherFieldDetails", {
    showOtherValue: value === "Yes",
    values: otherValues
  });
};

  const handleRowChange = (id, field, value) => {
  setOtherValues((prev) => {
    const updatedValues = prev.map(row =>
      row.id === id ? { ...row, [field]: value } : row
    );
    updateTabData("otherFieldDetails", {
      showOtherValue: showOtherValue === "Yes",
      values: updatedValues
    });
    return updatedValues;
  });
};

  const handleCheckboxChange = (id) => {
  setOtherValues((prev) => {
    const updatedValues = prev.map((row) =>
      row.id === id ? { ...row, selected: !row.selected } : row
    );

    // Direct parent sync – latest values ke saath
    updateTabData("otherFieldDetails", {
      showOtherValue: showOtherValue === "Yes",
      values: updatedValues
    });

    return updatedValues;
  });
};

  // Optional: local validation (parent ke main save button pe bhi chal sakta hai)
  const validateForm = () => {
    if (showOtherValue === "Yes") {
      const hasSelected = otherValues.some(row => row.selected);
      if (!hasSelected) {
        toast.error("At least one other value (Remark, Result, etc.) should be selected");
        return false;
      }

      const hasInvalidManual = otherValues.some(row => 
        row.selected && row.basis === "Manual" && !row.value.trim()
      );
      if (hasInvalidManual) {
        toast.error("Manual basis rows must have a value entered");
        return false;
      }
    }
    return true;
  };

  return (
    <div className="form-section other-field-details">
      <div className="form-row">
        <div className="form-group full-width">
          <label>
            Want To Show Other Value (i.e. Rank, Result) <span className="required"></span>
          </label>
          <div className="radio-group">
            <label>
              <input
                type="radio"
                name="showOtherValue"
                value="Yes"
                checked={showOtherValue === "Yes"}
                onChange={handleShowChange}
              />
              Yes
            </label>
            <label>
              <input
                type="radio"
                name="showOtherValue"
                value="No"
                checked={showOtherValue === "No"}
                onChange={handleShowChange}
              />
              No
            </label>
          </div>
        </div>
      </div>

      {showOtherValue === "Yes" && (
        <div className="form-row">
          <div className="form-group full-width">
            <div className="other-values-table">
              <div className="table-header">
                <div>Select</div>
                <div>Name</div>
                <div>Rank</div>
                <div>Label For Marksheet</div>
                <div>Shown On Basis Of</div>
                <div>Value (Only if manually entered)</div>
              </div>

              {otherValues.map((row) => (
                <div key={row.id} className="table-row">
                  <div>
                    <input
                      type="checkbox"
                      checked={row.selected}
                      onChange={() => handleCheckboxChange(row.id)}
                    />
                  </div>

                  <div>
                    <input
                      type="text"
                      value={row.name}
                      onChange={(e) => handleRowChange(row.id, "name", e.target.value)}
                      placeholder="e.g. REMARK"
                    />
                  </div>

                  <div>
                    <input
                      type="number"
                      min="1"
                      value={row.rank}
                      onChange={(e) => handleRowChange(row.id, "rank", e.target.value)}
                    />
                  </div>

                  <div>
                    <input
                      type="text"
                      value={row.label}
                      onChange={(e) => handleRowChange(row.id, "label", e.target.value)}
                      placeholder="e.g. REMARK"
                    />
                  </div>

                  <div className="basis-radio">
                    <label>
                      <input
                        type="radio"
                        name={`basis-${row.id}`}
                        value="ERP"
                        checked={row.basis === "ERP"}
                        onChange={() => handleRowChange(row.id, "basis", "ERP")}
                      />
                      ERP
                    </label>
                    <label>
                      <input
                        type="radio"
                        name={`basis-${row.id}`}
                        value="Manual"
                        checked={row.basis === "Manual"}
                        onChange={() => handleRowChange(row.id, "basis", "Manual")}
                      />
                      Manual
                    </label>
                  </div>

                  <div>
                    <input
                      type="text"
                      value={row.value}
                      onChange={(e) => handleRowChange(row.id, "value", e.target.value)}
                      placeholder="Manual value"
                      disabled={row.basis !== "Manual"}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}