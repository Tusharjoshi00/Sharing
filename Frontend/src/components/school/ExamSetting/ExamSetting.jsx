import React, { useState, useEffect } from "react";
import { api } from "../../../services/api";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./ExamSetting.css";

import HeaderDetails from "./tabs/HeaderDetails";
import MarksDetails from "./tabs/MarksDetails";
import SubjectDetails from "./tabs/SubjectDetails";
import ExtraFieldDetails from "./tabs/ExtraFieldDetails";
import OtherFieldDetails from "./tabs/OtherFieldDetails";
import SignatureDetails from "./tabs/SignatureDetails";
import OtherDetails from "./tabs/OtherDetails";
import MarksheetDesign from "./tabs/MarksheetDesign";

const tabs = [
  "Header Details",
  "Marks Details",
  "Subject Details",
  "Extra Field Details",
  "Other Field Details",
  "Signature Details",
  "Other Details",
  "Marksheet Design",
];

export default function ExamSetting() {
  const [activeTab, setActiveTab] = useState("Header Details");
  const [showTabs, setShowTabs] = useState(false);
  const [settingsExist, setSettingsExist] = useState(false);

  // ── CLASS SELECTION STATES (UPDATED FOR MULTIPLE + ALL) ──
  const [classList, setClassList] = useState([]);
  const [selectedClasses, setSelectedClasses] = useState([]);
  const [loadingClasses, setLoadingClasses] = useState(true);

  // ── CENTRAL STATE FOR ALL TABS DATA ──
  const [allSettings, setAllSettings] = useState({
    headerDetails: {},
    marksDetails: {},
    subjectDetails: {},
    extraFieldDetails: {},
    otherFieldDetails: {},
    signatureDetails: {},
    otherDetails: {},
    marksheetDesign: {},
  });

  // ── FUNCTION TO UPDATE TAB DATA ──
  const updateTabData = (tabKey, data) => {
    setAllSettings((prev) => ({
      ...prev,
      [tabKey]: data,
    }));
  };

  // ── FETCH CLASSES ON MOUNT ──
  useEffect(() => {
    const storedSchoolId = sessionStorage.getItem("schoolId");
    console.log("Stored schoolId from sessionStorage:", storedSchoolId); // debug

    if (storedSchoolId) {
      const fetchClasses = async () => {
        try {
          setLoadingClasses(true);
          const response = await api.get(`/api/classes?schoolId=${storedSchoolId}`);
          console.log("Classes API full response:", response); // debug
          console.log("Classes data:", response.data); // debug
          setClassList(response.data || []);
        } catch (error) {
          console.error("Classes fetch error:", error.response?.data || error.message);
          toast.error("Failed to load classes");
        } finally {
          setLoadingClasses(false);
        }
      };
      fetchClasses();
    } else {
      console.warn("No schoolId found in sessionStorage!");
      toast.error("School ID missing – please login again");
    }
  }, []);
  // ── CHECK FOR EXISTING SETTINGS ──
  useEffect(() => {
    if (selectedClasses.length === 1) {
      const checkSettings = async () => {
        try {
          const storedSchoolId = sessionStorage.getItem("schoolId");
          const response = await api.get(
            `/api/exam-settings?className=${selectedClasses[0]}&schoolId=${storedSchoolId}`
          );

          if (response.data?.success && response.data.data) {
            console.log("Found existing settings");
            setSettingsExist(true);
            toast.warn("Settings already exist! Please use 'Edit/Delete Exam Setting' to modify them.", {
              autoClose: 5000
            });
            // Auto-deselect the class so user doesn't proceed
            setSelectedClasses([]);
          } else {
            console.log("No existing settings found, good to go");
            setSettingsExist(false);
            // Reset to defaults
            setAllSettings({
              headerDetails: {},
              marksDetails: {},
              subjectDetails: {},
              extraFieldDetails: {},
              otherFieldDetails: {},
              signatureDetails: {},
              otherDetails: {},
              marksheetDesign: {},
            });
          }
        } catch (err) {
          console.log("Settings fetch error (likely 404):", err);
          setSettingsExist(false);
        }
      };

      checkSettings();
    } else {
      setSettingsExist(false);
    }
  }, [selectedClasses]);


  const handleProceed = () => {
    if (selectedClasses.length === 0) {
      toast.error("Please select at least one class!");
      return;
    }
    if (settingsExist) {
      toast.error("Settings already exist! Please go to 'Edit/Delete Exam Setting' to change.");
      return;
    }
    setShowTabs(true);
    setActiveTab("Header Details");
  };

  const handleSave = async () => {
    if (selectedClasses.length === 0) {
      toast.error("Classes select karo pehle!");
      return;
    }

    const storedSchoolId = sessionStorage.getItem("schoolId");

    const payload = {
      schoolId: storedSchoolId,
      classNames: selectedClasses,
      ...allSettings,
    };

    try {
      // Create new only
      const response = await api.post("/api/exam-settings", payload);

      if (response.data.success) {
        toast.success("Settings saved!");
        // Now settings exist
        setSettingsExist(true);
      }
    } catch (error) {
      console.error("Save error:", error);
      toast.error(error.response?.data?.message || "Failed to save settings");
    }
  };

  const renderTab = () => {
    const commonProps = {
      isEditMode: false,
      selectedClass: selectedClasses[0] || "",
      updateTabData,
      initialData: allSettings
    };

    switch (activeTab) {
      case "Header Details": return <HeaderDetails {...commonProps} />;
      case "Marks Details": return <MarksDetails {...commonProps} />;
      case "Subject Details": return <SubjectDetails {...commonProps} />;
      case "Extra Field Details": return <ExtraFieldDetails {...commonProps} />;
      case "Other Field Details": return <OtherFieldDetails {...commonProps} />;
      case "Signature Details": return <SignatureDetails {...commonProps} />;
      case "Other Details": return <OtherDetails {...commonProps} />;
      case "Marksheet Design": return <MarksheetDesign {...commonProps} />;
      default: return null;
    }
  };

  return (
    <div className="exam-setting-wrapper">
      <ToastContainer position="top-right" autoClose={3000} />
      <div className="exam-card">
        <div className="exam-header">
          <h3>Exam Setting</h3>
          <div className="exam-links">
            {/* Link removed as per requirement */}
          </div>
        </div>

        {/* UPDATED CLASS SELECT - MULTIPLE + ALL */}
        <div className="class-section">
          <h4>Select Classes</h4>

          {loadingClasses ? (
            <p className="loading-text">Loading classes...</p>
          ) : classList.length === 0 ? (
            <p className="no-classes">No classes found</p>
          ) : (
            <>
              {/* Quick action buttons */}
              <div className="quick-actions" style={{ marginBottom: 16, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                {/* <button
                  className="btn-secondary"
                  onClick={() => setSelectedClasses(["All"])}
                  disabled={selectedClasses.includes("All")}
                >
                  Select All Classes
                </button> */}

                <button
                  className="btn-outline"
                  onClick={() => setSelectedClasses([])}
                  disabled={selectedClasses.length === 0}
                >
                  Clear All
                </button>
              </div>

              {/* Class chips / cards */}
              <div
                className="class-grid"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
                  gap: 12,
                  maxHeight: '320px',
                  overflowY: 'auto',
                  padding: '8px',
                  border: '1px solid #e0e0e0',
                  borderRadius: '8px',
                  background: '#f9f9f9',
                }}
              >
                <div
                  className={`class-chip ${selectedClasses.includes("All") ? "selected" : ""}`}
                  onClick={() => setSelectedClasses(["All"])}
                  style={{
                    padding: '12px 16px',
                    borderRadius: '8px',
                    background: selectedClasses.includes("All") ? '#1976d2' : '#e3f2fd',
                    color: selectedClasses.includes("All") ? 'white' : '#1976d2',
                    fontWeight: selectedClasses.includes("All") ? 600 : 500,
                    cursor: 'pointer',
                    textAlign: 'center',
                    border: '1px solid #bbdefb',
                    userSelect: 'none',
                  }}
                >
                  All Classes
                </div>

                {classList.map((cls) => {
                  const isSelected =
                    selectedClasses.includes("All") || selectedClasses.includes(cls.baseName);

                  return (
                    <div
                      key={cls._id || cls.baseName}
                      className={`class-chip ${isSelected ? "selected" : ""}`}
                      onClick={() => {
                        // If "All" is selected → clicking any class removes All and selects only this one
                        if (selectedClasses.includes("All")) {
                          setSelectedClasses([cls.baseName]);
                          return;
                        }

                        setSelectedClasses((prev) => {
                          if (prev.includes(cls.baseName)) {
                            return prev.filter((item) => item !== cls.baseName);
                          } else {
                            return [...prev, cls.baseName];
                          }
                        });
                      }}
                      style={{
                        padding: '12px 16px',
                        borderRadius: '8px',
                        background: isSelected ? '#1976d2' : 'white',
                        color: isSelected ? 'white' : '#333',
                        fontWeight: isSelected ? 600 : 400,
                        cursor: 'pointer',
                        textAlign: 'center',
                        border: isSelected ? '1px solid #1565c0' : '1px solid #ddd',
                        boxShadow: isSelected ? '0 2px 8px rgba(0,0,0,0.12)' : 'none',
                        transition: 'all 0.2s',
                        userSelect: 'none',
                      }}
                    >
                      {cls.baseName}
                    </div>
                  );
                })}
              </div>

              {/* Selection summary + helper text */}
              <div style={{ marginTop: 12, color: '#555', fontSize: '0.9rem' }}>
                {selectedClasses.includes("All") ? (
                  <strong>All classes selected</strong>
                ) : selectedClasses.length === 0 ? (
                  <span>No classes selected</span>
                ) : (
                  <span>
                    {selectedClasses.length} class
                    {selectedClasses.length !== 1 ? "es" : ""} selected
                  </span>
                )}
              </div>

              <p
                className="helper-text"
                style={{ marginTop: 8, color: "#666", fontSize: "0.85rem", lineHeight: 1.4 }}
              >
                Click on any class to select/deselect • Use "Select All Classes" for bulk selection
              </p>

              <button
                className="btn-primary"
                onClick={handleProceed}
                disabled={loadingClasses || selectedClasses.length === 0 || settingsExist}
                style={{
                  marginTop: 20,
                  padding: '10px 24px',
                  cursor: settingsExist ? 'not-allowed' : 'pointer',
                  opacity: settingsExist ? 0.6 : 1
                }}
              >
                {settingsExist ? "Settings Already Exist" : "Proceed"}
              </button>
            </>
          )}
        </div>

        {/* TABS */}
        {showTabs && (
          <>
            <div className="exam-tabs">
              {tabs.map((tab) => (
                <button
                  key={tab}
                  className={activeTab === tab ? "tab active" : "tab"}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="tab-body">
              {renderTab()}

              <div style={{ textAlign: "center", marginTop: 30 }}>
                <button className="btn-primary" onClick={handleSave}>
                  Add Settings
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}