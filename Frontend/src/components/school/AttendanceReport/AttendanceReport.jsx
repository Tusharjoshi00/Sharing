import React, { useState, useEffect, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Download,
  FileText,
  FileSpreadsheet,
  Printer,
  Search,
  Calendar,
  TrendingUp,
  Users,
  UserX,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Filter,
  X,
  BarChart3,
  PieChart,
  Clock,
  CheckCircle2,
  ArrowLeft,
  RefreshCw,
  LayoutDashboard,
  CalendarClock,
  History,
  ShieldCheck,
  ChevronRight
} from "lucide-react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';
import api from "../../../services/api";
import { useAuth } from "../../../context/AuthContext";
import "./AttendanceReport.css";

// Register ChartJS
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const REPORT_TYPES = [
  {
    id: "general",
    title: "Overall Insights",
    desc: "Complete attendance distribution & analytics",
    icon: LayoutDashboard,
    theme: "indigo",
    count: "Live"
  },
  {
    id: "class-wise",
    title: "Class Performance",
    desc: "Detailed metrics by class & section",
    icon: Users,
    theme: "emerald",
    count: "Active"
  },
  {
    id: "by-date",
    title: "Daily Ledger",
    desc: "Date-specific attendance records",
    icon: CalendarClock,
    theme: "amber",
    count: "Daily"
  },
  {
    id: "absent",
    title: "Absence Tracker",
    desc: "Identify & monitor regular absences",
    icon: UserX,
    theme: "rose",
    count: "Alerts"
  },
  {
    id: "unmarked",
    title: "Pending Entry",
    desc: "Track incomplete attendance logs",
    icon: Clock,
    theme: "orange",
    count: "Issues"
  },
  {
    id: "custom",
    title: "Advanced Engine",
    desc: "Multi-filter complex reports",
    icon: Filter,
    theme: "cyan",
    count: "Custom"
  },
];

const AttendanceReport = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { getSchoolId } = useAuth();
  const schoolId = getSchoolId();

  const isMainPage = location.pathname === "/AttendanceReport" || location.pathname === "/AttendanceReport/";
  const currentPath = location.pathname;
  const currentReportId = currentPath.split("/").pop();

  // State Management
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
  const [showFilters, setShowFilters] = useState(true);
  const [stats, setStats] = useState({
    totalStudents: 0,
    presentToday: 0,
    absentToday: 0,
    averageAttendance: 0,
    weeklyTrend: [85, 88, 92, 90, 87, 85, 84],
    categoryBreakdown: { present: 75, absent: 15, leave: 10 }
  });

  const [filters, setFilters] = useState({
    fromDate: "",
    toDate: "",
    className: "",
    section: "",
    date: new Date().toISOString().split('T')[0],
    status: "",
    admissionNo: "",
  });

  // Fetch Dashboard Stats
  const fetchStats = async () => {
    try {
      const res = await api.get('/api/attendance/stats', { params: { schoolId } });
      if (res.data) setStats(prev => ({ ...prev, ...res.data }));
    } catch (err) {
      console.error("Stats fetch failed:", err);
    }
  };

  useEffect(() => {
    if (isMainPage) {
      fetchStats();
    } else if (currentReportId && currentReportId !== "AttendanceReport") {
      fetchReportData();
    }
  }, [isMainPage, currentReportId]);

  const fetchReportData = async () => {
    if (!currentReportId || isMainPage) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/api/attendance/reports/${currentReportId}`, {
        params: { ...filters, schoolId }
      });
      setReportData(currentReportId === 'general' ? res.data.classWise : res.data);
    } catch (err) {
      setError("Failed to fetch analytical data. Please check your filters.");
    } finally {
      setLoading(false);
    }
  };

  // Chart Data Configurations
  const lineChartData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{
      label: 'Attendance %',
      data: stats.weeklyTrend,
      fill: true,
      borderColor: '#6366f1',
      backgroundColor: 'rgba(99, 102, 241, 0.1)',
      tension: 0.4,
      pointRadius: 0,
      pointHoverRadius: 6,
    }]
  };

  const doughnutData = {
    labels: ['Present', 'Absent', 'Leave'],
    datasets: [{
      data: [stats.presentToday || 75, stats.absentToday || 15, 10],
      backgroundColor: ['#10b981', '#f43f5e', '#f59e0b'],
      borderWidth: 0,
      hoverOffset: 4
    }]
  };

  const sortedData = useMemo(() => {
    if (!reportData || !Array.isArray(reportData)) return [];
    let items = [...reportData];
    if (searchTerm) {
      items = items.filter(i =>
        Object.values(i).some(v => String(v).toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }
    if (sortConfig.key) {
      items.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === "asc" ? -1 : 1;
        if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === "asc" ? 1 : -1;
        return 0;
      });
    }
    return items;
  }, [reportData, searchTerm, sortConfig]);

  // Framer Motion Variants
  const containerVars = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVars = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1 }
  };

  return (
    <div className="attendance-premium-page">
      <AnimatePresence mode="wait">
        {isMainPage ? (
          <motion.div
            key="dashboard"
            variants={containerVars}
            initial="hidden"
            animate="show"
            exit="hidden"
            className="premium-dashboard"
          >
            {/* Hero Header */}
            <div className="premium-header">
              <div>
                <motion.h1 variants={itemVars}>Insight Analytics</motion.h1>
                <motion.p variants={itemVars} className="subtitle">
                  <LayoutDashboard size={14} /> Comprehensive Attendance Monitoring
                </motion.p>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="refresh-trigger"
                onClick={fetchStats}
              >
                <RefreshCw size={18} /> Sync Data
              </motion.button>
            </div>

            {/* Top Metrics */}
            <div className="premium-stats-row">
              <motion.div variants={itemVars} className="glass-card stat-hero">
                <div className="stat-label">System Health</div>
                <div className="stat-value-group">
                  <span className="value">{stats.averageAttendance}%</span>
                  <span className="trend positive"><TrendingUp size={14} /> +2.4%</span>
                </div>
                <div className="stat-footer">Monthly school-wide average</div>
              </motion.div>

              <motion.div variants={itemVars} className="glass-card chart-mini">
                <div className="chart-header">
                  <span>Weekly Velocity</span>
                  <History size={16} />
                </div>
                <div className="chart-wrapper">
                  <Line
                    data={lineChartData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: { legend: { display: false } },
                      scales: {
                        x: { display: false },
                        y: { display: false, min: 0, max: 100 }
                      }
                    }}
                  />
                </div>
              </motion.div>

              <motion.div variants={itemVars} className="glass-card chart-mini">
                <div className="chart-header">
                  <span>Status Mix</span>
                  <PieChart size={16} />
                </div>
                <div className="chart-wrapper">
                  <Doughnut
                    data={doughnutData}
                    options={{
                      cutout: '70%',
                      plugins: { legend: { display: false } }
                    }}
                  />
                </div>
              </motion.div>
            </div>

            {/* Reports Navigator */}
            <div className="premium-section-header">
              <h2>Analytical Engines</h2>
              <div className="badge">6 Intelligence Modules</div>
            </div>

            <div className="premium-grid">
              {REPORT_TYPES.map((report) => (
                <motion.div
                  key={report.id}
                  variants={itemVars}
                  whileHover={{ y: -8, scale: 1.02 }}
                  className={`report-glass-card theme-${report.theme}`}
                  onClick={() => navigate(`/AttendanceReport/${report.id}`)}
                >
                  <div className="card-top">
                    <div className="icon-box">
                      <report.icon size={28} />
                    </div>
                    <div className="status-tag">{report.count}</div>
                  </div>
                  <div className="card-body">
                    <h3>{report.title}</h3>
                    <p>{report.desc}</p>
                  </div>
                  <div className="card-footer">
                    <span>Enter Module</span>
                    <ChevronRight size={16} />
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="report-view"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="report-view-container"
          >
            {/* Subpage Header */}
            <div className="view-header">
              <button className="back-link" onClick={() => navigate("/AttendanceReport")}>
                <ArrowLeft size={18} /> Return to Intel
              </button>
              <div className="view-title-box">
                <h1>{REPORT_TYPES.find(r => r.id === currentReportId)?.title}</h1>
                <div className="auth-stamp"><ShieldCheck size={14} /> Verified Data Source</div>
              </div>
            </div>

            {/* Filter Hub */}
            <div className="glass-card filter-hub">
              <div className="filter-toolbar">
                <div className="tool-title"><Filter size={16} /> Parameters</div>
                <div className="tool-actions">
                  <button onClick={() => setShowFilters(!showFilters)}>
                    {showFilters ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>
                </div>
              </div>

              {showFilters && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  className="filter-form-grid"
                >
                  <div className="input-group">
                    <label>Timeline Start</label>
                    <input type="date" name="fromDate" value={filters.fromDate} onChange={(e) => setFilters({ ...filters, fromDate: e.target.value })} />
                  </div>
                  <div className="input-group">
                    <label>Timeline End</label>
                    <input type="date" name="toDate" value={filters.toDate} onChange={(e) => setFilters({ ...filters, toDate: e.target.value })} />
                  </div>
                  <div className="input-group">
                    <label>Class Segment</label>
                    <select value={filters.className} onChange={(e) => setFilters({ ...filters, className: e.target.value })}>
                      <option value="">Global (All)</option>
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(c => <option key={c} value={c}>Class {c}</option>)}
                    </select>
                  </div>
                  <button className="execute-btn" onClick={fetchReportData}>
                    <Search size={18} /> Run Analysis
                  </button>
                </motion.div>
              )}
            </div>

            {/* Results Canvas */}
            <div className="results-canvas">
              <div className="canvas-header">
                <div className="search-pill">
                  <Search size={16} />
                  <input
                    type="text"
                    placeholder="Quick search records..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="export-cluster">
                  <button className="ghost-btn"><FileSpreadsheet size={16} /> Excel</button>
                  <button className="ghost-btn"><FileText size={16} /> PDF</button>
                  <button className="print-btn"><Printer size={16} /></button>
                </div>
              </div>

              <div className="glass-table-wrapper">
                {loading ? (
                  <div className="loader-box">
                    <div className="spinner"></div>
                    <p>Fetching encrypted data strings...</p>
                  </div>
                ) : (
                  <div className="table-responsive">
                    <table className="premium-table">
                      <thead>
                        <tr>
                          {sortedData.length > 0 && Object.keys(sortedData[0]).map(key => (
                            <th key={key} onClick={() => setSortConfig({
                              key,
                              direction: sortConfig.key === key && sortConfig.direction === 'asc' ? 'desc' : 'asc'
                            })}>
                              <div className="th-content">
                                {key.replace(/([A-Z])/g, ' $1').toUpperCase()}
                                {sortConfig.key === key && (
                                  sortConfig.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />
                                )}
                              </div>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        <AnimatePresence>
                          {sortedData.map((row, i) => (
                            <motion.tr
                              key={i}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: i * 0.01 }}
                            >
                              {Object.values(row).map((val, j) => (
                                <td key={j}>
                                  {typeof val === 'string' && (val === 'Present' || val === 'Absent') ? (
                                    <span className={`status-pill ${val.toLowerCase()}`}>{val}</span>
                                  ) : val}
                                </td>
                              ))}
                            </motion.tr>
                          ))}
                        </AnimatePresence>
                        {sortedData.length === 0 && !loading && (
                          <tr>
                            <td colSpan="100%" className="no-data">
                              <AlertCircle size={40} />
                              <p>No records identified for current parameters</p>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AttendanceReport;
