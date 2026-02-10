import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
// import "./SubjectDetails.css"
export default function SubjectDetails({ isEditMode, selectedClass, updateTabData, initialData }) {
  const [subTab, setSubTab] = useState("co");

  // Co-scholastic defaults
  const defaultCo = {
    showCoArea: "No",
    coHeader: "",
    coHeaderTermPosition: "Beginning of Header",
    coAreaContain: "Each Term",
  };

  // Other Subject defaults
  const defaultOther = {
    showOtherArea: "No",
    otherHeader: "",
    otherHeaderTermPosition: "Beginning of Header",
    otherAreaContain: "Each Term",
  };

  // Additional Subject defaults
  const defaultAdd = {
    showAdditionalArea: "No",
    additionalHeader: "",
  };

  // Subject Group Position defaults
  const defaultPosition = "Down";

  const [coData, setCoData] = useState(initialData?.subjectDetails?.coScholastic || defaultCo);
  const [otherData, setOtherData] = useState(initialData?.subjectDetails?.other || defaultOther);
  const [addData, setAddData] = useState(initialData?.subjectDetails?.additional || defaultAdd);
  const [positionData, setPositionData] = useState(initialData?.subjectDetails?.groupPosition || defaultPosition);

  // Edit mode mein backend se load hone par pre-fill
  useEffect(() => {
    if (isEditMode && initialData?.subjectDetails) {
      setCoData(initialData.subjectDetails.coScholastic || defaultCo);
      setOtherData(initialData.subjectDetails.other || defaultOther);
      setAddData(initialData.subjectDetails.additional || defaultAdd);
      setPositionData(initialData.subjectDetails.groupPosition || defaultPosition);
    }
  }, [isEditMode, initialData]);

  // Har sub-tab change hone pe parent ko update bhej do
  // useEffect(() => {
  //   if (updateTabData) {
  //     updateTabData("subjectDetails", {
  //       coScholastic: coData,
  //       other: otherData,
  //       additional: addData,
  //       groupPosition: positionData,
  //     });
  //   }
  // }, [coData, otherData, addData, positionData, updateTabData]);

  const handleCoChange = (e) => {
  const { name, value } = e.target;
  setCoData((prev) => {
    const updated = { ...prev, [name]: value };
    updateTabData("subjectDetails", {   // pura object bhej do
      ...initialData?.subjectDetails,
      coScholastic: updated
    });
    return updated;
  });
};

  const handleOtherChange = (e) => {
  const { name, value } = e.target;
  
  setOtherData((prev) => {
    const updatedOther = { ...prev, [name]: value };

    // Direct parent sync – pura subjectDetails object bhej do
    updateTabData("subjectDetails", {
      coScholastic: coData,
      other: updatedOther,
      additional: addData,
      groupPosition: positionData
    });

    return updatedOther;
  });
};

  const handleAddChange = (e) => {
  const { name, value } = e.target;
  
  setAddData((prev) => {
    const updatedAdd = { ...prev, [name]: value };

    updateTabData("subjectDetails", {
      coScholastic: coData,
      other: otherData,
      additional: updatedAdd,
      groupPosition: positionData
    });

    return updatedAdd;
  });
};

  const handlePositionChange = (e) => {
  const { name, value } = e.target;
  
  setPositionData(value);  // yahan sirf string hai, to direct set

  // Direct parent sync
  updateTabData("subjectDetails", {
    coScholastic: coData,
    other: otherData,
    additional: addData,
    groupPosition: value
  });
};

  // Optional: local validation (parent ke main save button pe bhi chal sakta hai)
  const validateForm = () => {
    // Co-scholastic required fields
    if (coData.showCoArea === "Yes" && !coData.coHeader.trim()) {
      toast.error("Co-scholastic Header is required when shown");
      return false;
    }
    if (coData.showCoArea === "Yes" && !coData.coHeaderTermPosition) {
      toast.error("Co-scholastic Term Name Position is required");
      return false;
    }
    // Similar for other tabs if needed
    return true;
  };

  return (
    <div className="form-section subject-details">
      <div className="sub-tabs">
        <button
          onClick={() => setSubTab("co")}
          className={subTab === "co" ? "active" : ""}
        >
          Co-scholastic Subject
        </button>
        <button
          onClick={() => setSubTab("other")}
          className={subTab === "other" ? "active" : ""}
        >
          Other Subject
        </button>
        <button
          onClick={() => setSubTab("additional")}
          className={subTab === "additional" ? "active" : ""}
        >
          Additional Subject
        </button>
        <button
          onClick={() => setSubTab("position")}
          className={subTab === "position" ? "active" : ""}
        >
          Subject Group Position Setting
        </button>
      </div>

      {subTab === "co" && (
        <>
          <div className="form-row">
            <div className="form-group">
              <label>
                Show Co-scholastic Area <span className="required"></span>
              </label>
              <div className="radio-group">
                <label>
                  <input
                    type="radio"
                    name="showCoArea"
                    value="Yes"
                    checked={coData.showCoArea === "Yes"}
                    onChange={handleCoChange}
                  />
                  Yes
                </label>
                <label>
                  <input
                    type="radio"
                    name="showCoArea"
                    value="No"
                    checked={coData.showCoArea === "No"}
                    onChange={handleCoChange}
                  />
                  No
                </label>
              </div>
            </div>

            <div className="form-group">
              <label>Header for Co-scholastic Area</label>
              <input
                type="text"
                name="coHeader"
                value={coData.coHeader}
                onChange={handleCoChange}
                placeholder="e.g. Co-Scholastic Areas"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>
                Co-scholastic Header Contain Term Name At <span className="required"></span>
              </label>
              <div className="radio-group">
                <label>
                  <input
                    type="radio"
                    name="coHeaderTermPosition"
                    value="Beginning of Header"
                    checked={coData.coHeaderTermPosition === "Beginning of Header"}
                    onChange={handleCoChange}
                  />
                  Beginning of Header
                </label>
                <label>
                  <input
                    type="radio"
                    name="coHeaderTermPosition"
                    value="End of Header"
                    checked={coData.coHeaderTermPosition === "End of Header"}
                    onChange={handleCoChange}
                  />
                  End of Header
                </label>
                <label>
                  <input
                    type="radio"
                    name="coHeaderTermPosition"
                    value="Don't Add Term Name"
                    checked={coData.coHeaderTermPosition === "Don't Add Term Name"}
                    onChange={handleCoChange}
                  />
                  Don't Add Term Name
                </label>
              </div>
            </div>

            <div className="form-group">
              <label>
                Co-scholastic Area Contain <span className="required"></span>
              </label>
              <div className="radio-group">
                <label>
                  <input
                    type="radio"
                    name="coAreaContain"
                    value="Each Term"
                    checked={coData.coAreaContain === "Each Term"}
                    onChange={handleCoChange}
                  />
                  Each Term
                </label>
                <label>
                  <input
                    type="radio"
                    name="coAreaContain"
                    value="Last Term"
                    checked={coData.coAreaContain === "Last Term"}
                    onChange={handleCoChange}
                  />
                  Last Term
                </label>
              </div>
            </div>
          </div>
        </>
      )}

      {subTab === "other" && (
        <>
          <div className="form-row">
            <div className="form-group">
              <label>
                Show Other Subject Area <span className="required"></span>
              </label>
              <div className="radio-group">
                <label>
                  <input
                    type="radio"
                    name="showOtherArea"
                    value="Yes"
                    checked={otherData.showOtherArea === "Yes"}
                    onChange={handleOtherChange}
                  />
                  Yes
                </label>
                <label>
                  <input
                    type="radio"
                    name="showOtherArea"
                    value="No"
                    checked={otherData.showOtherArea === "No"}
                    onChange={handleOtherChange}
                  />
                  No
                </label>
              </div>
            </div>

            <div className="form-group">
              <label>Header for Other Subject Area</label>
              <input
                type="text"
                name="otherHeader"
                value={otherData.otherHeader}
                onChange={handleOtherChange}
                placeholder="e.g. Other Subjects"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>
                Other Subject Contain Term Name At <span className="required"></span>
              </label>
              <div className="radio-group">
                <label>
                  <input
                    type="radio"
                    name="otherHeaderTermPosition"
                    value="Beginning of Header"
                    checked={otherData.otherHeaderTermPosition === "Beginning of Header"}
                    onChange={handleOtherChange}
                  />
                  Beginning of Header
                </label>
                <label>
                  <input
                    type="radio"
                    name="otherHeaderTermPosition"
                    value="End of Header"
                    checked={otherData.otherHeaderTermPosition === "End of Header"}
                    onChange={handleOtherChange}
                  />
                  End of Header
                </label>
                <label>
                  <input
                    type="radio"
                    name="otherHeaderTermPosition"
                    value="Don't Add Term Name"
                    checked={otherData.otherHeaderTermPosition === "Don't Add Term Name"}
                    onChange={handleOtherChange}
                  />
                  Don't Add Term Name
                </label>
              </div>
            </div>

            <div className="form-group">
              <label>
                Other Subject Area Contain <span className="required"></span>
              </label>
              <div className="radio-group">
                <label>
                  <input
                    type="radio"
                    name="otherAreaContain"
                    value="Each Term"
                    checked={otherData.otherAreaContain === "Each Term"}
                    onChange={handleOtherChange}
                  />
                  Each Term
                </label>
                <label>
                  <input
                    type="radio"
                    name="otherAreaContain"
                    value="Last Term"
                    checked={otherData.otherAreaContain === "Last Term"}
                    onChange={handleOtherChange}
                  />
                  Last Term
                </label>
              </div>
            </div>
          </div>
        </>
      )}

      {subTab === "additional" && (
        <div className="form-row">
          <div className="form-group">
            <label>
              Show Additional Subject Area <span className="required"></span>
            </label>
            <div className="radio-group">
              <label>
                <input
                  type="radio"
                  name="showAdditionalArea"
                  value="Yes"
                  checked={addData.showAdditionalArea === "Yes"}
                  onChange={handleAddChange}
                />
                Yes
              </label>
              <label>
                <input
                  type="radio"
                  name="showAdditionalArea"
                  value="No"
                  checked={addData.showAdditionalArea === "No"}
                  onChange={handleAddChange}
                />
                No
              </label>
            </div>
          </div>

          <div className="form-group">
            <label>Header for Additional Subject Area</label>
            <input
              type="text"
              name="additionalHeader"
              value={addData.additionalHeader}
              onChange={handleAddChange}
              placeholder="e.g. Additional Subjects"
            />
          </div>
        </div>
      )}

      {subTab === "position" && (
        <div className="form-row">
          <div className="form-group">
            <label>Subject Group Position</label>
            <div className="radio-group">
              <label>
                <input
                  type="radio"
                  name="subjectGroupPosition"
                  value="Top"
                  checked={positionData === "Top"}
                  onChange={handlePositionChange}
                />
                Top
              </label>
              <label>
                <input
                  type="radio"
                  name="subjectGroupPosition"
                  value="Down"
                  checked={positionData === "Down"}
                  onChange={handlePositionChange}
                />
                Down
              </label>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}