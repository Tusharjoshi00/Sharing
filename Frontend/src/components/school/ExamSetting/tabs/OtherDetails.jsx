import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";

export default function OtherDetails({ isEditMode, selectedClass, updateTabData, initialData }) {
  const initialRows = [
    {
      id: 1,
      detail: "Each Term will contain total of its exam",
      yesNo: "Yes",
      nameIfYes: "Total",
      extraSetting: "Each Term & Final Total",
    },
    {
      id: 2,
      detail: "Each Term will contain grade",
      yesNo: "Yes",
      nameIfYes: "Grade",
      extraSetting: "Each Term & Final Total",
    },
    {
      id: 3,
      detail: "Marksheet will contain final total (in last column)",
      yesNo: "Yes",
      nameIfYes: "Final Total",
      extraSetting: "",
    },
    {
      id: 4,
      detail: "Marksheet will contain final grade (in last column)",
      yesNo: "Yes",
      nameIfYes: "Final Grade",
      extraSetting: "Final Grade",
    },
    {
      id: 5,
      detail: "Marksheet will contain final percentage (in last column)",
      yesNo: "No",
      nameIfYes: "Final Percentage",
      extraSetting: "",
    },
    {
      id: 6,
      detail: "Marksheet will contain total (in last row)",
      yesNo: "Yes",
      nameIfYes: "Total",
      extraSetting: "Each Term & Final Total",
    },
    {
      id: 7,
      detail: "Marksheet will contain percentage (in last row)",
      yesNo: "Yes",
      nameIfYes: "%",
      extraSetting: "Each Term & Final Total",
    },
    {
      id: 8,
      detail: "Marksheet will contain grade (in last row)",
      yesNo: "Yes",
      nameIfYes: "Overall Grade",
      extraSetting: "Final Grade",
    },
  ];

  const [rows, setRows] = useState(
    initialData?.otherDetails?.rows || initialRows
  );

  // Edit mode mein backend se load hone par pre-fill
  useEffect(() => {
    if (isEditMode && initialData?.otherDetails?.rows) {
      setRows(initialData.otherDetails.rows);
    }
  }, [isEditMode, initialData]);

  // Har change pe parent (ExamSetting) ko pura data bhej do
  // useEffect(() => {
  //   if (updateTabData) {
  //     updateTabData("otherDetails", {
  //       rows,
  //     });
  //   }
  // }, [rows, updateTabData]);

  const handleYesNoChange = (id, value) => {
  setRows((prev) => {
    const updatedRows = prev.map(row =>
      row.id === id ? { ...row, yesNo: value } : row
    );
    updateTabData("otherDetails", { rows: updatedRows });
    return updatedRows;
  });
};

  const handleNameChange = (id, value) => {
  setRows((prev) => {
    const updatedRows = prev.map((row) =>
      row.id === id ? { ...row, nameIfYes: value } : row
    );

    // Direct parent sync – ab safe hai kyuki parent mein compare logic hai
    updateTabData("otherDetails", { rows: updatedRows });

    return updatedRows;
  });
};

  const handleExtraSettingChange = (id, value) => {
  setRows((prev) => {
    const updatedRows = prev.map((row) =>
      row.id === id ? { ...row, extraSetting: value } : row
    );

    // Direct parent sync
    updateTabData("otherDetails", { rows: updatedRows });

    return updatedRows;
  });
};

  // Optional: local validation (parent ke main save button pe bhi chal sakta hai)
  const validateForm = () => {
    const invalidRows = rows.filter(row => row.yesNo === "Yes" && !row.nameIfYes.trim());
    if (invalidRows.length > 0) {
      toast.error("If Yes selected, then 'If Yes, Then Name' is required");
      return false;
    }

    const invalidExtra = rows.filter(row => 
      row.yesNo === "Yes" && 
      (row.id >= 6 && row.id <= 8) && 
      !row.extraSetting
    );
    if (invalidExtra.length > 0) {
      toast.error("Extra Setting is required for rows 6, 7, and 8 when Yes selected");
      return false;
    }

    return true;
  };

  return (
    <div className="form-section other-details">
      <h4 className="section-title">Fill Other Details</h4>

      <div className="table-wrapper">
        <table className="details-table">
          <thead>
            <tr>
              <th>S.No.</th>
              <th>Detail</th>
              <th>Yes / No <span className="required">*</span></th>
              <th>If Yes, Then Name <span className="required">*</span></th>
              <th>Extra Setting</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td className="sno">{row.id}</td>
                <td className="detail">{row.detail}</td>
                <td className="yes-no">
                  <div className="radio-group">
                    <label>
                      <input
                        type="radio"
                        name={`yesno-${row.id}`}
                        value="Yes"
                        checked={row.yesNo === "Yes"}
                        onChange={() => handleYesNoChange(row.id, "Yes")}
                      />
                      Yes
                    </label>
                    <label>
                      <input
                        type="radio"
                        name={`yesno-${row.id}`}
                        value="No"
                        checked={row.yesNo === "No"}
                        onChange={() => handleYesNoChange(row.id, "No")}
                      />
                      No
                    </label>
                  </div>
                </td>
                <td className="if-yes">
                  {row.yesNo === "Yes" && (
                    <input
                      type="text"
                      value={row.nameIfYes}
                      onChange={(e) => handleNameChange(row.id, e.target.value)}
                      placeholder="e.g. Total / Final Grade"
                    />
                  )}
                </td>
                <td className="extra-setting">
                  {row.yesNo === "Yes" && row.id >= 6 && (
                    <div className="radio-group extra">
                      {row.id === 6 || row.id === 7 ? (
                        // Row 6 & 7: Total / Percentage in last row
                        <>
                          <label>
                            <input
                              type="radio"
                              name={`extra-${row.id}`}
                              value="Each Exam"
                              checked={row.extraSetting === "Each Exam"}
                              onChange={() => handleExtraSettingChange(row.id, "Each Exam")}
                            />
                            Each Exam
                          </label>
                          <label>
                            <input
                              type="radio"
                              name={`extra-${row.id}`}
                              value="Each Term & Final Total"
                              checked={row.extraSetting === "Each Term & Final Total"}
                              onChange={() => handleExtraSettingChange(row.id, "Each Term & Final Total")}
                            />
                            Each Term & Final Total
                          </label>
                          <label>
                            <input
                              type="radio"
                              name={`extra-${row.id}`}
                              value="Last Term"
                              checked={row.extraSetting === "Last Term"}
                              onChange={() => handleExtraSettingChange(row.id, "Last Term")}
                            />
                            Last Term
                          </label>
                          <label>
                            <input
                              type="radio"
                              name={`extra-${row.id}`}
                              value="In Final Total"
                              checked={row.extraSetting === "In Final Total"}
                              onChange={() => handleExtraSettingChange(row.id, "In Final Total")}
                            />
                            In Final Total
                          </label>
                        </>
                      ) : (
                        // Row 8: Grade in last row
                        <>
                          <label>
                            <input
                              type="radio"
                              name={`extra-${row.id}`}
                              value="Final Total"
                              checked={row.extraSetting === "Final Total"}
                              onChange={() => handleExtraSettingChange(row.id, "Final Total")}
                            />
                            Final Total
                          </label>
                          <label>
                            <input
                              type="radio"
                              name={`extra-${row.id}`}
                              value="Final Grade"
                              checked={row.extraSetting === "Final Grade"}
                              onChange={() => handleExtraSettingChange(row.id, "Final Grade")}
                            />
                            Final Grade
                          </label>
                        </>
                      )}
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}