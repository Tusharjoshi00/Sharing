import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
// import "./MarksDetails.css"
export default function MarksDetails({ isEditMode, selectedClass, updateTabData, initialData }) {
  const defaultData = {
    marksEntryType: "Marks",
    includeMaxMarksForML: "No",
    includeMaxMarksForAB: "No",
    finalMarksShouldBe: "Total",
    rankGeneratedOn: "Total Marks",
    showScholasticGradeScale: "No",
    showCoScholasticGradeScale: "No",
    gradeScaleFormat: "Vertical",
    showExamMarksWithExamName: "No",
    roundOffMarks: "No",
    roundOffPercentage: "No",
    typeOfRoundOff: "Upper",
    selectMarksFormat: "2",
    passingPercentage: 33,
    gradeRules: []
  };

  const [formData, setFormData] = useState(
    initialData?.marksDetails || defaultData
  );

  // Edit mode mein backend se load hone par pre-fill
  useEffect(() => {
    if (isEditMode && initialData?.marksDetails) {
      setFormData(initialData.marksDetails);
    }
  }, [isEditMode, initialData]);

  // Har change pe parent (ExamSetting) ko update bhejo
  // useEffect(() => {
  //   if (updateTabData) {
  //     updateTabData("marksDetails", formData);
  //   }
  // }, [formData, updateTabData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const updated = { ...prev, [name]: value };
      updateTabData("marksDetails", updated);
      return updated;
    });
  };

  const handleGradeChange = (index, field, value) => {
    const newRules = [...(formData.gradeRules || [])];
    if (!newRules[index]) newRules[index] = {};
    newRules[index][field] = value;

    setFormData(prev => {
      const updated = { ...prev, gradeRules: newRules };
      updateTabData("marksDetails", updated);
      return updated;
    });
  };

  const addGradeRule = () => {
    setFormData(prev => {
      const updated = { ...prev, gradeRules: [...(prev.gradeRules || []), { minMarks: "", maxMarks: "", grade: "" }] };
      updateTabData("marksDetails", updated);
      return updated;
    });
  };

  const removeGradeRule = (index) => {
    setFormData(prev => {
      const updated = { ...prev, gradeRules: (prev.gradeRules || []).filter((_, i) => i !== index) };
      updateTabData("marksDetails", updated);
      return updated;
    });
  };

  const showRoundOffType = formData.roundOffMarks === "Yes";

  // Optional: local validation (parent ke main save button pe bhi chal sakta hai)
  const validateForm = () => {
    if (!["Marks", "Grade"].includes(formData.marksEntryType)) {
      toast.error("Marks entry type is required");
      return false;
    }
    if (!formData.finalMarksShouldBe) {
      toast.error("Final Marks Should Be selection is required");
      return false;
    }
    if (!formData.rankGeneratedOn) {
      toast.error("Rank generation basis is required");
      return false;
    }
    if (showRoundOffType && !formData.typeOfRoundOff) {
      toast.error("Type of Round Off is required when Round Off Marks is Yes");
      return false;
    }
    if (!formData.selectMarksFormat) {
      toast.error("Select Marks Format is required");
      return false;
    }
    return true;
  };

  return (
    <div className="form-section marks-details">
      <div className="form-row">
        <div className="form-group">
          <label>
            Marks will be entered in form of <span className="required"></span>
          </label>
          <div className="radio-group">
            <label>
              <input
                type="radio"
                name="marksEntryType"
                value="Marks"
                checked={formData.marksEntryType === "Marks"}
                onChange={handleChange}
              />
              Marks
            </label>
            <label>
              <input
                type="radio"
                name="marksEntryType"
                value="Grade"
                checked={formData.marksEntryType === "Grade"}
                onChange={handleChange}
              />
              Grade
            </label>
          </div>
        </div>

        <div className="form-group">
          <label>
            In Case Of medical leave(ML),include max marks in marksheet <span className="required"></span>
          </label>
          <div className="radio-group">
            <label>
              <input
                type="radio"
                name="includeMaxMarksForML"
                value="Yes"
                checked={formData.includeMaxMarksForML === "Yes"}
                onChange={handleChange}
              />
              Yes
            </label>
            <label>
              <input
                type="radio"
                name="includeMaxMarksForML"
                value="No"
                checked={formData.includeMaxMarksForML === "No"}
                onChange={handleChange}
              />
              No
            </label>
          </div>
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>
            In case of absent(AB), include max marks in marksheet <span className="required"></span>
          </label>
          <div className="radio-group">
            <label>
              <input
                type="radio"
                name="includeMaxMarksForAB"
                value="Yes"
                checked={formData.includeMaxMarksForAB === "Yes"}
                onChange={handleChange}
              />
              Yes
            </label>
            <label>
              <input
                type="radio"
                name="includeMaxMarksForAB"
                value="No"
                checked={formData.includeMaxMarksForAB === "No"}
                onChange={handleChange}
              />
              No
            </label>
          </div>
        </div>

        <div className="form-group">
          <label>Final Marks Should Be <span className="required"></span></label>
          <div className="radio-group">
            <label>
              <input
                type="radio"
                name="finalMarksShouldBe"
                value="Total"
                checked={formData.finalMarksShouldBe === "Total"}
                onChange={handleChange}
              />
              Total Of Term's Marks
            </label>
            <label>
              <input
                type="radio"
                name="finalMarksShouldBe"
                value="Average"
                checked={formData.finalMarksShouldBe === "Average"}
                onChange={handleChange}
              />
              Average Of Term's Marks
            </label>
            <label>
              <input
                type="radio"
                name="finalMarksShouldBe"
                value="Percentage"
                checked={formData.finalMarksShouldBe === "Percentage"}
                onChange={handleChange}
              />
              Percentage Of Term's Marks
            </label>
          </div>
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Rank Must Be Generated On Basis Of <span className="required"></span></label>
          <div className="radio-group">
            <label>
              <input
                type="radio"
                name="rankGeneratedOn"
                value="Total Marks"
                checked={formData.rankGeneratedOn === "Total Marks"}
                onChange={handleChange}
              />
              Total Marks
            </label>
            <label>
              <input
                type="radio"
                name="rankGeneratedOn"
                value="Percentage"
                checked={formData.rankGeneratedOn === "Percentage"}
                onChange={handleChange}
              />
              Percentage
            </label>
          </div>
        </div>

        <div className="form-group">
          <label>Show Scholastic Grade Scale in Marksheet <span className="required"></span></label>
          <div className="radio-group">
            <label>
              <input
                type="radio"
                name="showScholasticGradeScale"
                value="Yes"
                checked={formData.showScholasticGradeScale === "Yes"}
                onChange={handleChange}
              />
              Yes
            </label>
            <label>
              <input
                type="radio"
                name="showScholasticGradeScale"
                value="No"
                checked={formData.showScholasticGradeScale === "No"}
                onChange={handleChange}
              />
              No
            </label>
          </div>
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Show Co-Scholastic Grade Scale in Marksheet <span className="required"></span></label>
          <div className="radio-group">
            <label>
              <input
                type="radio"
                name="showCoScholasticGradeScale"
                value="Yes"
                checked={formData.showCoScholasticGradeScale === "Yes"}
                onChange={handleChange}
              />
              Yes
            </label>
            <label>
              <input
                type="radio"
                name="showCoScholasticGradeScale"
                value="No"
                checked={formData.showCoScholasticGradeScale === "No"}
                onChange={handleChange}
              />
              No
            </label>
          </div>
        </div>

        <div className="form-group">
          <label>Grade Scale Format Should Be <span className="required"></span></label>
          <div className="radio-group">
            <label>
              <input
                type="radio"
                name="gradeScaleFormat"
                value="Horizontal"
                checked={formData.gradeScaleFormat === "Horizontal"}
                onChange={handleChange}
              />
              Horizontal
            </label>
            <label>
              <input
                type="radio"
                name="gradeScaleFormat"
                value="Vertical"
                checked={formData.gradeScaleFormat === "Vertical"}
                onChange={handleChange}
              />
              Vertical
            </label>
          </div>
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Want To Show Exam Marks With Exam Name <span className="required"></span></label>
          <div className="radio-group">
            <label>
              <input
                type="radio"
                name="showExamMarksWithExamName"
                value="Yes"
                checked={formData.showExamMarksWithExamName === "Yes"}
                onChange={handleChange}
              />
              Yes
            </label>
            <label>
              <input
                type="radio"
                name="showExamMarksWithExamName"
                value="No"
                checked={formData.showExamMarksWithExamName === "No"}
                onChange={handleChange}
              />
              No
            </label>
          </div>
        </div>

        <div className="form-group">
          <label>Round Off Marks <span className="required"></span></label>
          <div className="radio-group">
            <label>
              <input
                type="radio"
                name="roundOffMarks"
                value="Yes"
                checked={formData.roundOffMarks === "Yes"}
                onChange={handleChange}
              />
              Yes
            </label>
            <label>
              <input
                type="radio"
                name="roundOffMarks"
                value="No"
                checked={formData.roundOffMarks === "No"}
                onChange={handleChange}
              />
              No
            </label>
          </div>
        </div>
      </div>

      {showRoundOffType && (
        <div className="form-row">
          <div className="form-group">
            <label>Type Of Round Off <span className="required"></span></label>
            <div className="radio-group">
              <label>
                <input
                  type="radio"
                  name="typeOfRoundOff"
                  value="Upper"
                  checked={formData.typeOfRoundOff === "Upper"}
                  onChange={handleChange}
                />
                Upper (0.01=1,0.99=1)
              </label>
              <label>
                <input
                  type="radio"
                  name="typeOfRoundOff"
                  value="Mid"
                  checked={formData.typeOfRoundOff === "Mid"}
                  onChange={handleChange}
                />
                Mid (0.01=0,0.99=1)
              </label>
              <label>
                <input
                  type="radio"
                  name="typeOfRoundOff"
                  value="Lower"
                  checked={formData.typeOfRoundOff === "Lower"}
                  onChange={handleChange}
                />
                Lower (0.99=0,0.01=0)
              </label>
            </div>
          </div>
        </div>
      )}

      <div className="form-row">
        <div className="form-group full-width">
          <label>Select Marks Format <span className="required"></span></label>
          <div className="radio-group format-options">
            <label>
              <input
                type="radio"
                name="selectMarksFormat"
                value="2"
                checked={formData.selectMarksFormat === "2"}
                onChange={handleChange}
              />
              2
            </label>
            <label>
              <input
                type="radio"
                name="selectMarksFormat"
                value="2.0"
                checked={formData.selectMarksFormat === "2.0"}
                onChange={handleChange}
              />
              2.0
            </label>
            <label>
              <input
                type="radio"
                name="selectMarksFormat"
                value="2.0/10.0"
                checked={formData.selectMarksFormat === "2.0/10.0"}
                onChange={handleChange}
              />
              2.0/10.0
            </label>
            <label>
              <input
                type="radio"
                name="selectMarksFormat"
                value="2.0/10"
                checked={formData.selectMarksFormat === "2.0/10"}
                onChange={handleChange}
              />
              2.0/10
            </label>
            <label>
              <input
                type="radio"
                name="selectMarksFormat"
                value="2/10"
                checked={formData.selectMarksFormat === "2/10"}
                onChange={handleChange}
              />
              2/10
            </label>
            <label>
              <input
                type="radio"
                name="selectMarksFormat"
                value="2/10.0"
                checked={formData.selectMarksFormat === "2/10.0"}
                onChange={handleChange}
              />
              2/10.0
            </label>
          </div>
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Round Off Percentage <span className="required"></span></label>
          <div className="radio-group">
            <label>
              <input
                type="radio"
                name="roundOffPercentage"
                value="Yes"
                checked={formData.roundOffPercentage === "Yes"}
                onChange={handleChange}
              />
              Yes
            </label>
            <label>
              <input
                type="radio"
                name="roundOffPercentage"
                value="No"
                checked={formData.roundOffPercentage === "No"}
                onChange={handleChange}
              />
              No
            </label>
          </div>
        </div>

        <div className="form-group">
          <label>Passing Percentage (%)</label>
          <input
            type="number"
            name="passingPercentage"
            value={formData.passingPercentage || 33}
            onChange={handleChange}
            className="form-control"
            style={{ padding: '8px', border: '1px solid #ccc', borderRadius: '4px', width: '100px' }}
          />
        </div>
      </div>

      <div className="form-row" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
        <label style={{ fontWeight: 'bold', marginBottom: '10px' }}>Set a grade according to marks</label>

        {(formData.gradeRules || []).map((rule, index) => (
          <div key={index} style={{ display: 'flex', gap: '10px', marginBottom: '10px', alignItems: 'center' }}>
            <input
              type="number"
              placeholder="Min Marks"
              value={rule.minMarks}
              onChange={(e) => handleGradeChange(index, 'minMarks', e.target.value)}
              style={{ padding: '8px', border: '1px solid #ccc', borderRadius: '4px', width: '100px' }}
            />
            <span>-</span>
            <input
              type="number"
              placeholder="Max Marks"
              value={rule.maxMarks}
              onChange={(e) => handleGradeChange(index, 'maxMarks', e.target.value)}
              style={{ padding: '8px', border: '1px solid #ccc', borderRadius: '4px', width: '100px' }}
            />
            <span>=</span>
            <input
              type="text"
              placeholder="Grade (e.g. A+)"
              value={rule.grade}
              onChange={(e) => handleGradeChange(index, 'grade', e.target.value)}
              style={{ padding: '8px', border: '1px solid #ccc', borderRadius: '4px', width: '100px' }}
            />
            <button
              type="button"
              onClick={() => removeGradeRule(index)}
              style={{ background: 'red', color: 'white', border: 'none', borderRadius: '50%', width: '25px', height: '25px', cursor: 'pointer' }}
            >
              X
            </button>
          </div>
        ))}

        <button
          type="button"
          onClick={addGradeRule}
          style={{ padding: '8px 16px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
        >
          + Add Grade Rule
        </button>
      </div>
    </div>
  );
}