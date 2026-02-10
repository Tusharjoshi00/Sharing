import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
// import "./ExtraFieldDetails.css"
export default function ExtraFieldDetails({ isEditMode, selectedClass, updateTabData, initialData }) {
  const [showExtraTable, setShowExtraTable] = useState("No");

  const defaultFields = [
    { id: 1, selected: true, name: "Height(cm.)", rank: "1", termSetting: "Last Term" },
    { id: 2, selected: true, name: "Weight(Kg.)", rank: "2", termSetting: "Last Term" },
    { id: 3, selected: false, name: "Blood Group", rank: "3", termSetting: "Last Term" },
    { id: 4, selected: false, name: "Vision", rank: "4", termSetting: "Last Term" },
    { id: 5, selected: false, name: "Attendance", rank: "5", termSetting: "Last Term" },
  ];

  const [extraFields, setExtraFields] = useState(
    initialData?.extraFieldDetails?.fields || defaultFields
  );

  const [placeOfTable, setPlaceOfTable] = useState(
    initialData?.extraFieldDetails?.place || "Top"
  );

  const [selectDesign, setSelectDesign] = useState(
    initialData?.extraFieldDetails?.design || "Format 1"
  );

  // Edit mode mein backend se load hone par pre-fill
  useEffect(() => {
    if (isEditMode && initialData?.extraFieldDetails) {
      setShowExtraTable(initialData.extraFieldDetails.showExtraTable ? "Yes" : "No");
      setExtraFields(initialData.extraFieldDetails.fields || defaultFields);
      setPlaceOfTable(initialData.extraFieldDetails.place || "Top");
      setSelectDesign(initialData.extraFieldDetails.design || "Format 1");
    }
  }, [isEditMode, initialData]);

  // Har change pe parent (ExamSetting) ko pura data bhej do
  useEffect(() => {
    if (updateTabData) {
      updateTabData("extraFieldDetails", {
        showExtraTable: showExtraTable === "Yes",
        place: placeOfTable,
        design: selectDesign,
        fields: extraFields,
      });
    }
  }, [showExtraTable, placeOfTable, selectDesign, extraFields, updateTabData]);

  const handleShowChange = (e) => {
  const value = e.target.value;
  setShowExtraTable(value);
  updateTabData("extraFieldDetails", {
    showExtraTable: value === "Yes",
    place: placeOfTable,
    design: selectDesign,
    fields: extraFields
  });
};

  const handleFieldChange = (id, field, value) => {
  setExtraFields((prev) => {
    const updatedFields = prev.map(item =>
      item.id === id ? { ...item, [field]: value } : item
    );
    updateTabData("extraFieldDetails", {
      showExtraTable: showExtraTable === "Yes",
      place: placeOfTable,
      design: selectDesign,
      fields: updatedFields
    });
    return updatedFields;
  });
};
  const handleCheckboxChange = (id) => {
  setExtraFields((prev) => {
    const updatedFields = prev.map((item) =>
      item.id === id ? { ...item, selected: !item.selected } : item
    );

    // Direct parent sync – ab safe hai kyuki parent mein compare logic hai
    updateTabData("extraFieldDetails", {
      showExtraTable: showExtraTable === "Yes",
      place: placeOfTable,
      design: selectDesign,
      fields: updatedFields
    });

    return updatedFields;
  });
};

  // Optional: local validation (parent ke main save button pe bhi chal sakta hai)
  const validateForm = () => {
    if (showExtraTable === "Yes") {
      if (!placeOfTable) {
        toast.error("Place of Extra Field Table is required");
        return false;
      }
      if (!selectDesign) {
        toast.error("Select Design is required");
        return false;
      }
      const hasSelected = extraFields.some(f => f.selected);
      if (!hasSelected) {
        toast.error("At least one extra field should be selected");
        return false;
      }
    }
    return true;
  };

  return (
    <div className="form-section extra-field-details">
      <div className="form-row">
        <div className="form-group full-width">
          <label>
            Want To Show Extra Field Table (i.e. Height, Weight) <span className="required"></span>
          </label>
          <div className="radio-group">
            <label>
              <input
                type="radio"
                name="showExtraTable"
                value="Yes"
                checked={showExtraTable === "Yes"}
                onChange={handleShowChange}
              />
              Yes
            </label>
            <label>
              <input
                type="radio"
                name="showExtraTable"
                value="No"
                checked={showExtraTable === "No"}
                onChange={handleShowChange}
              />
              No
            </label>
          </div>
        </div>
      </div>

      {showExtraTable === "Yes" && (
        <>
          {/* Place & Design */}
          <div className="form-row">
            <div className="form-group">
              <label>Place Of Extra Field Table <span className="required"></span></label>
              <div className="radio-group">
                <label>
                  <input
                    type="radio"
                    name="placeOfTable"
                    value="Top"
                    checked={placeOfTable === "Top"}
                    onChange={(e) => setPlaceOfTable(e.target.value)}
                  />
                  Top
                </label>
                <label>
                  <input
                    type="radio"
                    name="placeOfTable"
                    value="Bottom"
                    checked={placeOfTable === "Bottom"}
                    onChange={(e) => setPlaceOfTable(e.target.value)}
                  />
                  Bottom
                </label>
              </div>
            </div>

            <div className="form-group">
              <label>Select Design <span className="required"></span></label>
              <div className="radio-group">
                <label>
                  <input
                    type="radio"
                    name="selectDesign"
                    value="Format 1"
                    checked={selectDesign === "Format 1"}
                    onChange={(e) => setSelectDesign(e.target.value)}
                  />
                  Format 1
                </label>
                <label>
                  <input
                    type="radio"
                    name="selectDesign"
                    value="Format 2"
                    checked={selectDesign === "Format 2"}
                    onChange={(e) => setSelectDesign(e.target.value)}
                  />
                  Format 2
                </label>
              </div>
            </div>
          </div>

          {/* Dynamic Extra Fields Table */}
          <div className="form-row">
            <div className="form-group full-width">
              <div className="extra-fields-table">
                <div className="table-header">
                  <div>Select</div>
                  <div>Name</div>
                  <div>Rank</div>
                  <div>Extra Setting</div>
                </div>

                {extraFields.map((field) => (
                  <div key={field.id} className="table-row">
                    <div>
                      <input
                        type="checkbox"
                        checked={field.selected}
                        onChange={() => handleCheckboxChange(field.id)}
                      />
                    </div>
                    <div>
                      <input
                        type="text"
                        value={field.name}
                        onChange={(e) => handleFieldChange(field.id, "name", e.target.value)}
                        placeholder="e.g. Height(cm.)"
                      />
                    </div>
                    <div>
                      <input
                        type="number"
                        min="1"
                        value={field.rank}
                        onChange={(e) => handleFieldChange(field.id, "rank", e.target.value)}
                      />
                    </div>
                    <div className="term-radio">
                      <label>
                        <input
                          type="radio"
                          name={`term-${field.id}`}
                          value="All Term"
                          checked={field.termSetting === "All Term"}
                          onChange={() => handleFieldChange(field.id, "termSetting", "All Term")}
                        />
                        All Term
                      </label>
                      <label>
                        <input
                          type="radio"
                          name={`term-${field.id}`}
                          value="Last Term"
                          checked={field.termSetting === "Last Term"}
                          onChange={() => handleFieldChange(field.id, "termSetting", "Last Term")}
                        />
                        Last Term
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}