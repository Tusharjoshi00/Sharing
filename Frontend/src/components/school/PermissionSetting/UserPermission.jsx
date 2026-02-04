import React, { useState, useMemo, useEffect } from "react";
import { useAuth } from "../../../context/AuthContext";
import axios from "axios";
import {
  Shield, Check, X, Search, Save, LayoutGrid, Lock, Unlock,
  Copy, Save as SaveIcon, MoreVertical, Filter, Trash2, Edit, Eye,
  BookOpen, UserPlus, BookCopy
} from "lucide-react";

// Icons from Sidebar
import { BiSolidSchool } from "react-icons/bi";
import { HiOfficeBuilding } from "react-icons/hi";
import { FaSms } from "react-icons/fa";
import { IoPeople } from "react-icons/io5";
import { PiStudentBold } from "react-icons/pi";
import { HiAcademicCap } from "react-icons/hi";
import { MdCoPresent } from "react-icons/md";
import { FaBusinessTime } from "react-icons/fa";
import { IoCash } from "react-icons/io5";
import { FaVideo } from "react-icons/fa";
import { MdPlayLesson } from "react-icons/md";
import { PiExamFill } from "react-icons/pi";
import { CiCreditCard1 } from "react-icons/ci";
import { BiSolidCertification } from "react-icons/bi";
import { TbReportSearch } from "react-icons/tb";
import { IoSettings } from "react-icons/io5";
import { BiDetail } from "react-icons/bi";

import "./PermissionSetting.css";

/* ================= MODULE DATA ================= */

const PERMISSION_MODULES = [
  {
    id: "school_info",
    name: "School Info",
    icon: BiSolidSchool,
    description: "Basic school information and bank details.",
    permissions: ["School Information", "Bank Information"]
  },
  {
    id: "front_office",
    name: "Front Office",
    icon: HiOfficeBuilding,
    description: "Manage enquiries, visitors, and complaints.",
    permissions: ["Admission Enquiry", "Visitor Enquiry", "Complain Enquiry", "Concession Request", "All Enquiry"]
  },
  {
    id: "staff_info",
    name: "Staff Info",
    icon: IoPeople,
    description: "Staff management, attendance, and leave requests.",
    permissions: ["Staff Attendance", "Add Employee", "Edit/View Employee", "Assign ClassTeacher", "Edit/View ClassTeacher", "Staff Birthday", "Apply Leave", "All Leave request", "Inactive Report"]
  },
  {
    id: "student_info",
    name: "Student Info",
    icon: PiStudentBold,
    description: "Core student data, admissions, and performance.",
    permissions: ["Add Student", "Add Student(Bulk Upload)", "Edit/View Students", "Student Performance", "Class/Section Transfer", "Update roll number", "Students Birthday", "Documents", "Student promotion", "Student ExtraValues", "Student Attendance"]
  },
  {
    id: "academics",
    name: "Academics",
    icon: HiAcademicCap,
    description: "Manage classes, sections, and subjects.",
    permissions: ["Class Master", "Section Master", "Subject Master", "Teacher Subject Allocation"]
  },
  {
    id: "homework",
    name: "Homework",
    icon: BookCopy,
    description: "Manage student homework assignments and evaluations.",
    permissions: ["Assign Homework", "Homework Evaluation"]
  },
  {
    id: "attendance",
    name: "Attendance",
    icon: MdCoPresent,
    description: "Student attendance and leave management.",
    permissions: ["Student Attendance", "Student Leave", "Attendance Report"]
  },
  {
    id: "timetable",
    name: "Time table",
    icon: FaBusinessTime,
    description: "Class and teacher schedule configuration.",
    permissions: ["Settings", "Class TimeTable", "Teacher TimeTable"]
  },
  {
    id: "fee_collection",
    name: "Fee Collection",
    icon: IoCash,
    description: "Manage fees, concessions, and collections.",
    permissions: ["Connsession Category", "add Fees", "Class Fee Allocation", "Student Fee Allocation", "Fee Lock", "Late Fee Management", "UPIQRCode", "Collect Fee"]
  },
  {
    id: "digital_content",
    name: "Digital Content",
    icon: FaVideo,
    description: "Access and manage digital learning content.",
    permissions: ["View Digital Content"]
  },
  {
    id: "lesson_plan",
    name: "Lesson Plan",
    icon: MdPlayLesson,
    description: "Manage and view teaching lesson plans.",
    permissions: ["View Lesson Plan", "Add Lesson Plan"]
  },
  {
    id: "exam_master",
    name: "Exam Master",
    icon: PiExamFill,
    description: "Configuration for semesters and examinations.",
    permissions: ["AddSemester", "Edit/DeleteSemester", "Exam Setting"]
  },
  {
    id: "admit_card",
    name: "Admit Card",
    icon: CiCreditCard1,
    description: "Generate and manage examination hall tickets.",
    permissions: ["Add admit Card"]
  },
  {
    id: "certificates",
    name: "Certificates",
    icon: BiSolidCertification,
    description: "ID cards and various school certificates.",
    permissions: ["StudentCertificate", "StaffCertificate", "Student Id", "Staff Id"]
  },
  {
    id: "reports",
    name: "Reports",
    icon: TbReportSearch,
    description: "Access various school analytics and reports.",
    permissions: ["Graphical Report", "General Report", "Student Report", "Transport Report", "Fee Report", "Sms Report"]
  },
  {
    id: "session_wise",
    name: "Session Wise Details",
    icon: BiDetail,
    description: "Historical data from previous academic sessions.",
    permissions: ["Session Wise Attendance Record", "Session Wise Student Fee Collection Report"]
  },
  {
    id: "settings",
    name: "Settings",
    icon: IoSettings,
    description: "System configuration and user masters.",
    permissions: ["Permission Setting", "Auto Message Setting", "Student Master", "Staff Master"]
  },
  {
    id: "sms",
    name: "SMS",
    icon: FaSms,
    description: "Communication tools and message history.",
    permissions: ["Communication Guide", "Message Packs", "Group Message", "Random Message", "Class Wise Message", "Student Wise Message", "Staff Communication", "Enquiry Communication", "Root Wise Message"]
  }
];

const ROLE_TYPES = [
  { value: "Admin", label: "Admin", level: "Full Access" },
  { value: "Class Teacher", label: "Class Teacher", level: "Academic +" },
  { value: "Subject Teacher", label: "Subject Teacher", level: "Academic" },
  { value: "Front Office", label: "Front Office", level: "Front Desk" }
];

/* ================= MAIN COMPONENT ================= */

export default function UserPermission() {
  const { getSchoolId } = useAuth();
  const schoolId = getSchoolId();

  const [activeTab, setActiveTab] = useState(PERMISSION_MODULES[0].id);
  const [selectedRole, setSelectedRole] = useState("Admin");
  const [selectedPermissions, setSelectedPermissions] = useState(new Set());
  const [moduleAccess, setModuleAccess] = useState({}); // { moduleId: boolean }
  const [searchQuery, setSearchQuery] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showCopyModal, setShowCopyModal] = useState(false);

  // Fetch permissions when role changes
  useEffect(() => {
    if (selectedRole && schoolId) {
      loadPermissions();
    }
  }, [selectedRole, schoolId]);

  const loadPermissions = async () => {
    // If Admin is selected, pre-populate with full access
    if (selectedRole === "Admin") {
      const fullAccess = {};
      const fullSet = new Set();
      PERMISSION_MODULES.forEach(m => {
        fullAccess[m.id] = true;
        m.permissions.forEach(p => fullSet.add(`${m.id}:${p}`));
      });
      setModuleAccess(fullAccess);
      setSelectedPermissions(fullSet);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const response = await axios.get(`http://localhost:5000/api/permissions/${schoolId}/${selectedRole}`);
      const data = response.data;

      if (data && data.modules) {
        const newSet = new Set();
        const access = {};

        // Initialize all modules as disabled first
        PERMISSION_MODULES.forEach(m => access[m.id] = false);

        data.modules.forEach(mod => {
          access[mod.moduleId] = mod.isEnabled;
          if (mod.isEnabled && mod.actions) {
            mod.actions.forEach(action => {
              newSet.add(`${mod.moduleId}:${action}`);
            });
          }
        });

        setModuleAccess(access);
        setSelectedPermissions(newSet);
      } else {
        // Reset to default (all enabled, no sub-permissions) if no record found
        const defaultAccess = {};
        PERMISSION_MODULES.forEach(m => defaultAccess[m.id] = true);
        setModuleAccess(defaultAccess);
        setSelectedPermissions(new Set());
      }
    } catch (error) {
      console.error("Error loading permissions:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const currentModule = useMemo(() =>
    PERMISSION_MODULES.find(m => m.id === activeTab),
    [activeTab]);

  const filteredModules = useMemo(() => {
    if (!searchQuery) return PERMISSION_MODULES;
    const q = searchQuery.toLowerCase();
    return PERMISSION_MODULES.filter(m =>
      m.name.toLowerCase().includes(q) ||
      m.permissions.some(p => p.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  const activeModulePermissions = useMemo(() => {
    if (!currentModule || !searchQuery) return currentModule?.permissions || [];
    const q = searchQuery.toLowerCase();
    return currentModule.permissions.filter(p => p.toLowerCase().includes(q));
  }, [currentModule, searchQuery]);

  const togglePermission = (permission) => {
    // Admin permissions are locked to 'allowed'
    if (selectedRole === "Admin") return;

    const key = `${activeTab}:${permission}`;
    const newSet = new Set(selectedPermissions);
    newSet.has(key) ? newSet.delete(key) : newSet.add(key);
    setSelectedPermissions(newSet);
  };

  const toggleModuleAccess = (moduleId) => {
    // Admin module access is locked to 'allowed'
    if (selectedRole === "Admin") return;

    setModuleAccess(prev => ({
      ...prev,
      [moduleId]: !prev[moduleId]
    }));
  };

  const selectAllInModule = () => {
    if (!currentModule || selectedRole === "Admin") return;
    const newSet = new Set(selectedPermissions);
    currentModule.permissions.forEach(p => newSet.add(`${activeTab}:${p}`));
    setSelectedPermissions(newSet);
  };

  const clearAllInModule = () => {
    if (!currentModule || selectedRole === "Admin") return;
    const newSet = new Set(selectedPermissions);
    currentModule.permissions.forEach(p => newSet.delete(`${activeTab}:${p}`));
    setSelectedPermissions(newSet);
  };

  const handleSave = async () => {
    if (!schoolId) {
      alert("School ID not found. Please log in again.");
      return;
    }

    setIsSaving(true);
    try {
      // Format data for backend
      const modulesData = PERMISSION_MODULES.map(m => {
        const moduleActions = Array.from(selectedPermissions)
          .filter(p => p.startsWith(`${m.id}:`))
          .map(p => p.split(":")[1]);

        return {
          moduleId: m.id,
          isEnabled: moduleAccess[m.id] || false,
          actions: moduleActions
        };
      });

      await axios.post("http://localhost:5000/api/permissions/update", {
        schoolId,
        role: selectedRole,
        modules: modulesData
      });

      alert(`Permissions updated successfully for ${selectedRole}`);
    } catch (error) {
      console.error("Error saving permissions:", error);
      alert("Failed to save permissions. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="perm-container">
      {/* SIDEBAR */}
      <aside className="perm-sidebar">
        <div className="perm-sidebar-header">
          <Shield className="perm-logo-icon" />
          <div className="perm-logo-text">
            <h2>ERP Shield</h2>
            <span>Access Control</span>
          </div>
        </div>

        <div className="perm-search-box">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search modules..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <nav className="perm-nav">
          <div className="perm-nav-label">SYSTEM MODULES</div>
          {filteredModules.map(module => {
            const Icon = module.icon;
            const isAccessDisabled = !moduleAccess[module.id];
            const selectedInModule = module.permissions.filter(p => selectedPermissions.has(`${module.id}:${p}`)).length;

            return (
              <button
                key={module.id}
                className={`perm-nav-item ${activeTab === module.id ? 'active' : ''} ${isAccessDisabled ? 'disabled' : ''}`}
                onClick={() => setActiveTab(module.id)}
              >
                <div className="perm-nav-item-icon">
                  <Icon size={18} />
                </div>
                <div className="perm-nav-item-content">
                  <span className="name">{module.name}</span>
                  <span className="stats">{selectedInModule}/{module.permissions.length} actions</span>
                </div>
                {isAccessDisabled && <Lock size={12} className="lock-icon" />}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* MAIN CONTENT */}
      <main className="perm-main">
        {/* TOP BAR */}
        <header className="perm-top-bar">
          <div className="perm-top-left">
            <div className="role-selector-wrapper">
              <label>Editing Permissions For:</label>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="perm-role-select"
              >
                {ROLE_TYPES.map(role => (
                  <option key={role.value} value={role.value}>{role.label} ({role.level})</option>
                ))}
              </select>
            </div>
          </div>

          <div className="perm-top-right">
            <button className="perm-btn-secondary" onClick={() => setShowCopyModal(true)}>
              <Copy size={16} /> Copy From Role
            </button>
            <button className="perm-btn-primary" onClick={handleSave} disabled={isSaving}>
              <Save size={16} /> {isSaving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="perm-content-board">
          {isLoading ? (
            <div className="perm-loading-state">
              <div className="perm-spinner"></div>
              <span>Loading role permissions...</span>
            </div>
          ) : currentModule ? (
            <div className="perm-module-view">
              <div className="perm-module-header">
                <div className="perm-module-info">
                  <div className="perm-module-icon-wrapper">
                    {currentModule && <currentModule.icon size={24} />}
                  </div>
                  <div>
                    <h3>{currentModule?.name}</h3>
                    <p>{currentModule?.description}</p>
                  </div>
                </div>

                <div className="perm-module-toggle-area">
                  <span className={`perm-stat-badge ${moduleAccess[activeTab] ? 'enabled' : 'disabled'}`}>
                    {selectedRole === "Admin" ? 'System Locked' : (moduleAccess[activeTab] ? 'Module Enabled' : 'Module Disabled')}
                  </span>
                  <button
                    className={`perm-toggle-btn ${moduleAccess[activeTab] ? 'active' : ''} ${selectedRole === "Admin" ? 'disabled' : ''}`}
                    onClick={() => toggleModuleAccess(activeTab)}
                    disabled={selectedRole === "Admin"}
                  >
                    {moduleAccess[activeTab] ? <Unlock size={18} /> : <Lock size={18} />}
                    {selectedRole === "Admin" ? 'Always Enabled' : (moduleAccess[activeTab] ? 'Disable Module' : 'Enable Module')}
                  </button>
                </div>
              </div>

              {!moduleAccess[currentModule.id] ? (
                <div className="perm-locked-state">
                  <div className="locked-card">
                    <Lock size={48} />
                    <h2>Module Access Restricted</h2>
                    <p>This module is currently disabled for {selectedRole}. Actions cannot be configured while the module is disabled.</p>
                    <button onClick={() => toggleModuleAccess(currentModule.id)}>Enable Module</button>
                  </div>
                </div>
              ) : (
                <div className="perm-permissions-section">
                  <div className="section-header">
                    <h3>Action-level Permissions</h3>
                    <div className="section-actions">
                      <button onClick={selectAllInModule}>Select All</button>
                      <button onClick={clearAllInModule}>Clear All</button>
                    </div>
                  </div>

                  <div className="permissions-grid">
                    {activeModulePermissions.map((permission, index) => {
                      const isSelected = selectedPermissions.has(`${activeTab}:${permission}`);
                      return (
                        <div
                          key={index}
                          className={`perm-checkbox-card ${isSelected ? 'selected' : ''} ${selectedRole === "Admin" ? 'disabled' : ''}`}
                          onClick={() => togglePermission(permission)}
                        >
                          <div className={`checkbox-ui ${isSelected ? 'checked' : ''}`}>
                            {isSelected && <Check size={14} />}
                          </div>
                          <span className="perm-text">{permission}</span>
                        </div>
                      );
                    })}
                  </div>

                  {activeModulePermissions.length === 0 && (
                    <div className="no-results">
                      <Search size={32} />
                      <p>No permissions found matching "{searchQuery}"</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="perm-empty-state">
              <LayoutGrid size={64} />
              <h2>Select a module</h2>
              <p>Choose a module from the left sidebar to configure its permissions.</p>
            </div>
          )}
        </div>
      </main>

      {/* COPY MODAL MOCK */}
      {showCopyModal && (
        <div className="perm-modal-overlay">
          <div className="perm-modal">
            <div className="modal-header">
              <h3>Copy Permissions</h3>
              <button onClick={() => setShowCopyModal(false)}><X size={20} /></button>
            </div>
            <div className="modal-body">
              <p>Select a role to copy permissions from. This will overwrite current selections.</p>
              <select className="perm-role-select">
                {ROLE_TYPES.map(role => (
                  <option key={role.value} value={role.value}>{role.label}</option>
                ))}
              </select>
            </div>
            <div className="modal-footer">
              <button className="perm-btn-ghost" onClick={() => setShowCopyModal(false)}>Cancel</button>
              <button className="perm-btn-primary" onClick={() => setShowCopyModal(false)}>Process Copy</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}