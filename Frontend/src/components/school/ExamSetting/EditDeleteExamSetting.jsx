
import React, { useState, useEffect } from "react";
import { api } from "../../../services/api";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
// reusing existing css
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

export default function EditDeleteExamSetting() {
  const [activeTab, setActiveTab] = useState("Header Details");
  const [showTabs, setShowTabs] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);

  // ── CLASS SELECTION STATES ──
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

    if (storedSchoolId) {
      const fetchClasses = async () => {
        try {
          setLoadingClasses(true);
          const response = await api.get(`/api/classes?schoolId=${storedSchoolId}`);
          setClassList(response.data || []);
        } catch (error) {
          console.error("Classes fetch error:", error);
          toast.error("Failed to load classes");
        } finally {
          setLoadingClasses(false);
        }
      };
      fetchClasses();
    } else {
      toast.error("School ID missing – please login again");
    }
  }, []);

  // ── LOAD SAVED SETTINGS AUTOMATICALLY ──
  useEffect(() => {
    // Only fetch if a single class is selected 
    if (selectedClasses.length === 1) {
      const fetchSettings = async () => {
        try {
          const storedSchoolId = sessionStorage.getItem("schoolId");
          const response = await api.get(
            `/api/exam-settings?className=${selectedClasses[0]}&schoolId=${storedSchoolId}`
          );

          if (response.data?.success && response.data.data) {
            console.log("Found existing settings, entering Edit Mode");
            setAllSettings(response.data.data);
            setIsEditMode(true);
            // Auto show tabs if we found data? Maybe better to let user click proceed?
            // User flow: Select Class -> Proceed (to edit).
            // But if we want to mimic edit flow, we should probably wait for proceed or show tabs immediately if we decide so.
            // For now, let's keep it consistent: we just load data into state, user clicks Proceed to view/edit.
          } else {
            // Not found
            console.log("No existing settings found");
            setIsEditMode(false);
            setAllSettings({ // clear settings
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
          console.log("Settings fetch error:", err);
          setIsEditMode(false);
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
      };

      fetchSettings();
    } else {
      setIsEditMode(false);
    }
  }, [selectedClasses]);


  const handleProceed = () => {
    if (selectedClasses.length === 0) {
      toast.error("Please select at least one class!");
      return;
    }

    // In this module, we ONLY want to edit/delete existing settings.
    // If no setting loaded (isEditMode false), we should warn.
    if (!isEditMode) {
      toast.info("No existing exam settings found for this class. Please go to 'Exam Setting' to create new settings.");
      return;
    }

    setShowTabs(true);
    setActiveTab("Header Details");
  };

  const handleUpdate = async () => {
    if (selectedClasses.length === 0) {
      toast.error("Please select a class first!");
      return;
    }

    const storedSchoolId = sessionStorage.getItem("schoolId");

    const payload = {
      schoolId: storedSchoolId,
      classNames: selectedClasses,
      ...allSettings,
    };

    try {
      const response = await api.put(`/api/exam-settings/${selectedClasses[0]}`, payload);

      if (response.data.success) {
        toast.success("Settings updated successfully!");
      }
    } catch (error) {
      console.error("Update error:", error);
      toast.error(error.response?.data?.message || "Failed to update settings");
    }
  };

  const handleDelete = async () => {
    if (selectedClasses.length === 0) {
      toast.error("Please select a class first!");
      return;
    }

    if (!window.confirm(`Are you sure you want to delete exam settings for ${selectedClasses[0]}?`)) {
      return;
    }

    const storedSchoolId = sessionStorage.getItem("schoolId");

    try {
      const response = await api.delete(`/api/exam-settings/${selectedClasses[0]}?schoolId=${storedSchoolId}`);

      if (response.data.success || response.status === 200) {
        toast.success("Settings deleted successfully!");
        // Reset UI
        setShowTabs(false);
        setIsEditMode(false);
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
        setSelectedClasses([]); // Clear selection
      }
    } catch (error) {
      console.error("Delete error:", error);
      toast.error(error.response?.data?.message || "Failed to delete settings");
    }
  };

  const renderTab = () => {
    const commonProps = {
      isEditMode: true, // Always treating as edit in this module if tabs are shown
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
          <h3>Edit / Delete Exam Setting</h3>
        </div>

        {/* CLASS SELECT - MULTIPLE + ALL */}
        <div className="class-section">
          <h4>Select Class to Edit/Delete</h4>

          {loadingClasses ? (
            <p className="loading-text">Loading classes...</p>
          ) : classList.length === 0 ? (
            <p className="no-classes">No classes found</p>
          ) : (
            <>
              <div className="quick-actions" style={{ marginBottom: 16, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <button
                  className="btn-outline"
                  onClick={() => {
                    setSelectedClasses([]);
                    setShowTabs(false);
                    setIsEditMode(false);
                  }}
                  disabled={selectedClasses.length === 0}
                >
                  Clear Selection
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
                        // Single selection logic prefered for Edit/Delete usually, but code supports multiple check logic. 
                        // However, Edit implies one setting set. The backend uses logic to handle "All" or created classNames.
                        // I will keep the same selection logic but practically user should select one grouping.

                        if (selectedClasses.includes("All")) {
                          setSelectedClasses([cls.baseName]);
                          return;
                        }

                        // For Edit/Delete, usually we want to focus on one set of settings at a time.
                        // If I allow multiple, what settings do I show? 
                        // The original code uses `selectedClasses[0]` to fetch settings. 
                        // So I will force single selection behavior if not "All".
                        // Wait, the original code had multiple selection logic but only fetched for length === 1.
                        // Let's stick to that behavior.

                        setSelectedClasses((prev) => {
                          // Toggle logic
                          if (prev.includes(cls.baseName)) {
                            return prev.filter(c => c !== cls.baseName);
                          }
                          // If we want single select for simplicity in Edit:
                          // return [cls.baseName]; 
                          // But original allowed multiple. Let's allowing adding but only fetch on 1.
                          return [...prev, cls.baseName];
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

              {/* Only show Load/Proceed if 1 class (or "All" as single) selected is better for Edit context? 
                 The useEffect fetches when length === 1. 
                 User instruction says "Edit/Delete".
                 If I select 2 classes, I can't really "Edit" a common setting unless I know they share it.
                 For now, relying on the length === 1 check in useEffect.
             */}
              <button
                className="btn-primary"
                onClick={handleProceed}
                disabled={loadingClasses || selectedClasses.length === 0}
                style={{ marginTop: 20, padding: '10px 24px' }}
              >
                Proceed to Edit/Delete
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

              <div style={{ textAlign: "center", marginTop: 30, display: "flex", justifyContent: "center", gap: "20px" }}>
                <button className="btn-primary" onClick={handleUpdate}>
                  Update Settings
                </button>

                <button className="btn-secondary" style={{ backgroundColor: "#d32f2f", color: "white", border: "none" }} onClick={handleDelete}>
                  Delete Settings
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
