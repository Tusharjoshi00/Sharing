// Sidebar.jsx
import React, { useState, useMemo } from "react";
import { NavLink } from "react-router-dom";
import { BarChart2, ChevronRight, ChevronsRight, ExternalLink } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import './Sidebar.css';
import logo from '../../../assets/logo.jpg';
import { useAuth } from "../../../context/AuthContext";

// Icons
import { BiSolidSchool, BiDetail, BiSolidCertification } from "react-icons/bi";
import { HiOfficeBuilding, HiAcademicCap } from "react-icons/hi";
import { IoPeople, IoCash, IoSettings } from "react-icons/io5";
import { PiStudentBold, PiExamFill } from "react-icons/pi";
import { MdCoPresent, MdPlayLesson, MdAppSettingsAlt } from "react-icons/md";
import { FaBusinessTime, FaVideo, FaSms } from "react-icons/fa";
import { GrDocumentTest } from "react-icons/gr";
import { CiCreditCard1 } from "react-icons/ci";
import { TbReportSearch } from "react-icons/tb";
import { HiPencilAlt } from "react-icons/hi"


const SIDEBAR_ITEMS = [
  { name: "Dashboard", icon: BarChart2, path: "/schoolHome" },
  {
    name: "School Info",
    icon: BiSolidSchool,
    subItems: [
      { name: "School Information", icon: ChevronsRight, path: "/schoolInfo" },
      // { name: "School Document", icon: ChevronsRight, path: "/Document" },
      { name: "Bank Information", icon: ChevronsRight, path: '/BankDetail' },
    ],
  },
  {
    name: "Front Office",
    icon: HiOfficeBuilding,
    subItems: [
      { name: "Admission Enquiry", icon: ChevronsRight, path: "/AdmissionEnquiry" },
      { name: "Visitor Enquiry", icon: ChevronsRight, path: "/Visitors" },
      { name: "Complain Enquiry", icon: ChevronsRight, path: "/ComplaintForm" },
      { name: "Concession Request", icon: ChevronsRight, path: "/ConcessionsForm" },
      { name: "All Enquiry", icon: ChevronsRight, path: "/Enquiry" },
    ],
  },
  // {
  //   name: "Manage App",
  //   icon: MdAppSettingsAlt,
  //   subItems: [
  //     { name: "View Digital Content", icon: ChevronsRight },
  //     { name: "Online Exam Guide", icon: ChevronsRight },
  //     { name: "Online Exam", icon: ChevronsRight },
  //     { name: "Online Exam result", icon: ChevronsRight },
  //     { name: "Gallery", icon: ChevronsRight },
  //     { name: "Add Online Session", icon: ChevronsRight },
  //     { name: "View Online Session", icon: ChevronsRight },
  //     { name: "View Mitt Online Chat", icon: ChevronsRight },
  //     { name: "Homework", icon: ChevronsRight },
  //     { name: "Manual / Notes", icon: ChevronsRight },
  //     { name: "Syllabus", icon: ChevronsRight },
  //     { name: "Student Leave Request", icon: ChevronsRight },
  //   ],
  // },

  {
    name: "Staff info",
    icon: IoPeople,
    subItems: [
      { name: "Staff Attendance", icon: ChevronsRight, path: "/AttendancePage" },
      { name: "Add Employee", icon: ChevronsRight, path: "/Staff" },
      { name: "Edit/View Employee", icon: ChevronsRight, path: "/EditEmployee" },
      { name: "Assign ClassTeacher", icon: ChevronsRight, path: "/AssignClassTeacher" },
      { name: "Edit/View ClassTeacher", icon: ChevronsRight, path: "/EditClassTeacher" },
      { name: "Staff Birthday", icon: ChevronsRight, path: "/StaffBirthday" },
      // { name: "Staff anniversary", icon: ChevronsRight,path: "/StaffAnniversary" },
      { name: "Apply Leave", icon: ChevronsRight, path: "/LeaveApplication" },
      // { name: "Leave Balance", icon: ChevronsRight, path: "/LeaveBalance" },
      { name: "All Leave request", icon: ChevronsRight, path: "/AllLeaveRequests" },
      { name: "Inactive Report", icon: ChevronsRight, path: "/InactiveReport" },

    ],
  },
  {
    name: "Student info",
    icon: PiStudentBold,
    subItems: [
      { name: "Add Student", icon: ChevronsRight, path: "/StudentAdmissionForm" },
      { name: "Add Student(Bulk Upload),", icon: ChevronsRight, path: "/RegistrationExcelUpload" },
      { name: "Edit/View Students", icon: ChevronsRight, path: "/StudentDetails" },
      { name: "Student Performance", icon: ChevronsRight, path: "/StudentPerformance" },
      { name: "Class/Section Transfer", icon: ChevronsRight, path: "/ClassSectionTransfer" },
      { name: "Update roll number", icon: ChevronsRight, path: "/UpdateRollNumber" },
      { name: "Students Birthday", icon: ChevronsRight, path: "/StudentBirthday" },
      { name: "Documents", icon: ChevronsRight, path: "/StudentDocuments" },
      { name: "Student promotion", icon: ChevronsRight, path: "/StudentPromotion" },
      { name: "Student ExtraValues", icon: ChevronsRight },
      { name: "Student Attendance", icon: ChevronsRight, path: "/StudentAttendance" },
    ],
  },
  {
    name: "Academics",
    icon: HiAcademicCap,
    subItems: [
      { name: "Class Master", icon: ChevronsRight, path: "/AddClass1" },
      { name: "Section Master", icon: ChevronsRight, path: "/AddSections" },
      { name: "Subject Master", icon: ChevronsRight, path: "/Subjectmaster" },
      { name: "Teacher Master", icon: ChevronsRight, path: "/Teachermaster" },

    ],
  },

  {
    name: "Homework",
    icon: HiPencilAlt,
    subItems: [
      { name: "Assign Homework", icon: ChevronsRight, path: "/assignhomework" },
      { name: "Evaluate Homework", icon: ChevronsRight, path: "/evaluatehomework" },


    ],
  },


  {
    name: "Attendance",
    icon: MdCoPresent,
    subItems: [
      { name: "Student Attendance", icon: ChevronsRight, path: "/StudentAttendance" },
      { name: "Student Leave", icon: ChevronsRight, path: "/StudentLeave" },
      { name: "Attendance Report", icon: ChevronsRight, path: "/AttendanceReport" },
    ],
  },

  {
    name: "Time table",
    icon: FaBusinessTime,
    subItems: [
      { name: "Settings", icon: ChevronsRight, path: "/TimetableSetting" },
      { name: "Class TimeTable", icon: ChevronsRight, path: "/ClassTimeTable" },
      { name: "Teacher TimeTable", icon: ChevronsRight, path: "/TeacherTimeTable" },
    ],
  },
  {
    name: "Fee Collection",
    icon: IoCash,
    subItems: [
      // { name: "Collect Fee", icon: ChevronsRight,  path: "/CollectFee" },
      { name: "Connsession Category", icon: ChevronsRight, path: "/ConcessionManagement" },
      { name: "add Fees", icon: ChevronsRight, path: "/FeesManagement" },
      { name: "Class Fee Allocation", icon: ChevronsRight, path: "/ClassFeeAllocation" },
      { name: "Student Fee Allocation", icon: ChevronsRight, path: "/StudentFeeAllocation" },
      { name: "Fee Lock", icon: ChevronsRight, path: "/LockFeesModification" },
      { name: "Late Fee Management", icon: ChevronsRight, path: "/LateFeeManagement" },
      { name: "UPIQRCode", icon: ChevronsRight, path: "/UPIQRCode" },

      { name: "Collect Fee", icon: ChevronsRight, path: "/CollectFee1" },


      // { name: "Payment Receipt", icon: ChevronsRight ,path: "/PaymentReceipt"},
      // { name: "Cheque", icon: ChevronsRight, path: "/Cheques" },
      // { name: "Demand Notice", icon: ChevronsRight },
      // { name: "Fee Setting", icon: ChevronsRight },
    ],
  },
  // External Links - Open in new tab
  {
    name: "Digital Content",
    icon: FaVideo,
    url: "https://mittlearn.com",
  },
  {
    name: "Lesson Plan",
    icon: MdPlayLesson,
    url: "https://mittlearn.com",
  },
  {
    name: "Exam Master",
    icon: PiExamFill,
    subItems: [
      // { name: "Semester/Term Master", icon: ChevronsRight, path: "/AddSemester" },

      { name: "AddSemester", icon: ChevronsRight, path: "/AddSemester" },
      { name: "Edit/DeleteSemester", icon: ChevronsRight, path: "/EditDeleteSemester" },
      { name: "Exam Setting", icon: ChevronsRight, path: "/ExamSetting" },
      { name: "Edit/Delete Exam Setting", icon: ChevronsRight, path: "/EditDeleteExamSetting" },

      { name: "Add Exam", icon: ChevronsRight, path: "/AddExam" },
      { name: "Edit Exam", icon: ChevronsRight, path: "/EditExam" },
      { name: "Exam Ordering", icon: ChevronsRight, path: "/ExamOrdering" },

      { name: "Declare Result (Class)", icon: ChevronsRight, path: "/DeclareResultClass" },
      { name: "Declare Result (Student Wise)", icon: ChevronsRight, path: "/studentresult" },

      { name: "Hold Student Result", icon: ChevronsRight, path: "/HoldStudentResult" },
      { name: "Exam Lock", icon: ChevronsRight, path: "/ExamLock" },
      { name: "Exam Full Name", icon: ChevronsRight, path: "/ExamFullName" },
      { name: "Marksheet", icon: ChevronsRight, path: "/BulkMarkSheet" },
      { name: "Delete Exam Performance", icon: ChevronsRight, path: "/DeleteExamPerformance" }

    ],
  },
  { name: "TPG", icon: GrDocumentTest },
  {
    name: "Admit Card",
    icon: CiCreditCard1,
    subItems: [
      { name: "Add admit Card", icon: ChevronsRight, path: "/AdmitCard" },
      // { name: "View/Print admit card", icon: ChevronsRight },
    ],
  },
  {
    name: "Certificates",
    icon: BiSolidCertification,
    subItems: [
      { name: "StudentCertificate", icon: ChevronsRight, path: "/StudentCertificate" },
      { name: "StaffCertificate", icon: ChevronsRight, path: "/StaffCertificate" },
      { name: " Student Id", icon: ChevronsRight, path: "/StudentId" },
      { name: "Staff Id", icon: ChevronsRight, path: "/StaffId" },
      // { name: "Fee Setting Cancel TC report", icon: ChevronsRight },
      // { name: "Previous Session", icon: ChevronsRight },
      // { name: "Sports Certificates", icon: ChevronsRight },
    ],
  },
  {
    name: "Reports",
    icon: TbReportSearch,
    subItems: [
      { name: "Graphical Report", icon: ChevronsRight },
      { name: "General Report", icon: ChevronsRight },
      { name: "Student Report", icon: ChevronsRight },
      { name: "Transport Report", icon: ChevronsRight },
      { name: "Fee Report", icon: ChevronsRight },
      { name: "SMS Report", icon: ChevronsRight },
    ],
  },
  {
    name: "Session Wise Details",
    icon: BiDetail,
    subItems: [
      { name: "Session Wise Attendance Record", icon: ChevronsRight, path: "/PreviousAttendanceRecord" },
      { name: "Session Wise Student Fee Collection Report", icon: ChevronsRight, path: "/PreviousFeeRecord" },
    ],
  },
  {
    name: "Settings",
    icon: IoSettings,
    subItems: [
      { name: "Permission Setting", icon: ChevronsRight, path: "/PermissionSetting" },
      { name: "Auto Message Setting", icon: ChevronsRight, path: "/MessageSettings" },
      { name: "Student Master", icon: ChevronsRight, path: "/StudentLoginCredential" },
      { name: "Staff Master", icon: ChevronsRight, path: "/StaffMaster" },
    ],
  },
  {
    name: "SMS",
    icon: FaSms,
    subItems: [
      { name: "Send SMS", icon: ChevronsRight, path: "/sms" },
      { name: "SMS Delivery Report", icon: ChevronsRight, path: "/sms-delivery-report" },
      { name: "SMS Ledger", icon: ChevronsRight, path: "/sms-ledger" },
      { name: "Purchase History", icon: ChevronsRight, path: "/sms-purchase-history" }
    ],
  },
];




// Mapping from moduleId (from permissions) to sidebar item names
const MODULE_ID_TO_NAME_MAP = {
  'school_info': 'School Info',
  'front_office': 'Front Office',
  'staff_info': 'Staff info', // Note: sidebar uses lowercase 'i'
  'student_info': 'Student info', // Note: sidebar uses lowercase 'i'
  'academics': 'Academics',
  'attendance': 'Attendance',
  'timetable': 'Time table',
  'fee_collection': 'Fee Collection',
  'digital_content': 'Digital Content',
  'lesson_plan': 'Lesson Plan',
  'exam_master': 'Exam Master',
  'admit_card': 'Admit Card',
  'certificates': 'Certificates',
  'reports': 'Reports',
  'session_wise': 'Session Wise Details',
  'settings': 'Settings',
  'sms': 'SMS'
};

const Sidebar = () => {
  const [openDropdown, setOpenDropdown] = useState(null);
  const { user } = useAuth();
  const userRole = user?.role || localStorage.getItem('userRole');
  const userPermissions = user?.permissions || JSON.parse(localStorage.getItem('user'))?.permissions || [];

  const filteredItems = useMemo(() => {
    // School Admin and Master users see all modules
    if (userRole === 'SCHOOL' || userRole === 'MASTER') return SIDEBAR_ITEMS;

    // Filter for Teachers based on permissions
    if (!userPermissions || !Array.isArray(userPermissions) || userPermissions.length === 0) {
      // If no permissions, only show Dashboard
      return SIDEBAR_ITEMS.filter(item => item.name === 'Dashboard');
    }

    return SIDEBAR_ITEMS.map(item => {
      // Always show Dashboard
      if (item.name === 'Dashboard') return item;

      // Find permission for this module
      const permission = userPermissions.find(p => {
        if (!p || !p.moduleId) return false;
        const mappedName = MODULE_ID_TO_NAME_MAP[p.moduleId];
        return mappedName === item.name;
      });

      // If module not found or not enabled, don't show it
      if (!permission || !permission.isEnabled) return null;

      // If module has no sub-items, show it as is
      if (!item.subItems) return item;

      // Filter sub-items based on allowed actions
      const allowedActions = permission.actions || [];
      const filteredSubItems = item.subItems.filter(subItem => {
        // Check if this sub-item name matches any allowed action
        return allowedActions.some(action => {
          // Normalize both strings for comparison
          const normalizedAction = action.toLowerCase().trim().replace(/[,\s]+/g, ' ');
          const normalizedSubItem = subItem.name.toLowerCase().trim().replace(/[,\s]+/g, ' ');

          // Exact match or contains match
          return normalizedAction === normalizedSubItem ||
            normalizedSubItem.includes(normalizedAction) ||
            normalizedAction.includes(normalizedSubItem);
        });
      });

      // Only show module if it has at least one allowed sub-item
      if (filteredSubItems.length === 0) return null;

      return { ...item, subItems: filteredSubItems };
    }).filter(item => item !== null);
  }, [userRole, userPermissions]);

  return (
    <div className="sidebar">
      {/* Logo Section */}
      <div className="sidebar-logo">
        <img src={logo} alt="Logo" className="logo-icon" />
      </div>

      {/* Sidebar Navigation */}
      <nav className="sidebar-nav">
        {filteredItems.map((item) => (
          <div key={item.name} className="menu-item-wrapper">
            {/* Case 1: Internal Route */}
            {item.path && (
              <motion.div
                className={`menu-item ${item.subItems ? 'has-submenu' : ''}`}
                onClick={() => item.subItems && setOpenDropdown(openDropdown === item.name ? null : item.name)}
              >
                <NavLink
                  to={item.path}
                  className={({ isActive }) => `flex items-center w-full ${isActive ? 'active' : ''}`}
                >
                  <item.icon size={20} className="menu-icon" />
                  <span className="menu-label">{item.name}</span>
                </NavLink>
                {item.subItems && (
                  <motion.div
                    className="submenu-arrow"
                    animate={{ rotate: openDropdown === item.name ? 90 : 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <ChevronRight size={16} />
                  </motion.div>
                )}
              </motion.div>
            )}

            {/* Case 2: External URL (mittlearn.com) */}
            {item.url && (
              <motion.a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="menu-item"
                whileHover={{ x: 6 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="flex items-center">
                  <item.icon size={20} className="menu-icon" />
                  <span className="menu-label">{item.name}</span>
                </div>
                <ExternalLink size={14} className="ml-2 opacity-70" />
              </motion.a>
            )}

            {/* Case 3: Dropdown Menu (no path, has subItems) */}
            {!item.path && !item.url && (
              <motion.div
                className={`menu-item ${openDropdown === item.name ? 'active has-submenu' : ''} ${item.subItems ? 'has-submenu' : ''}`}
                onClick={() => item.subItems && setOpenDropdown(openDropdown === item.name ? null : item.name)}
              >
                <div className="flex items-center">
                  <item.icon size={20} className="menu-icon" />
                  <span className="menu-label">{item.name}</span>
                </div>
                {item.subItems && (
                  <motion.div
                    className="submenu-arrow"
                    animate={{ rotate: openDropdown === item.name ? 90 : 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <ChevronRight size={16} />
                  </motion.div>
                )}
              </motion.div>
            )}

            {/* Submenu */}
            <AnimatePresence>
              {item.subItems && openDropdown === item.name && (
                <motion.ul
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="submenu"
                >
                  {item.subItems.map((subItem, index) => (
                    <li key={index}>
                      {subItem.path ? (
                        <NavLink
                          to={subItem.path}
                          className={({ isActive }) => `submenu-link ${isActive ? 'active' : ''}`}
                        >
                          {subItem.icon && <subItem.icon size={16} />}
                          <span>{subItem.name}</span>
                        </NavLink>
                      ) : (
                        <div className="submenu-link">
                          {subItem.icon && <subItem.icon size={16} />}
                          <span>{subItem.name}</span>
                        </div>
                      )}
                    </li>
                  ))}
                </motion.ul>
              )}
            </AnimatePresence>
          </div>
        ))}
        {localStorage.getItem('userRole') === 'MASTER' && (
          <div className="menu-item-wrapper" style={{ marginTop: '20px', borderTop: '1px solid rgba(0,0,0,0.05)', paddingTop: '10px' }}>
            <NavLink to="/SelectSchool" className="menu-item">
              <BiSolidSchool size={20} className="menu-icon" style={{ color: '#d35400' }} />
              <span className="menu-label" style={{ color: '#d35400', fontWeight: '700' }}>Switch School</span>
            </NavLink>
          </div>
        )}
      </nav>
    </div>
  );
};

export default Sidebar;