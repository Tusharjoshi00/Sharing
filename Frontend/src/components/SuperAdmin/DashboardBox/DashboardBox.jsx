// DashboardBox.jsx
import React, { useState, useEffect } from 'react';
import './dashboardbox.css';
import { FaSchool } from "react-icons/fa";
import { PiStudentFill } from "react-icons/pi";
import { MdEmojiPeople } from "react-icons/md";
import { IoMdAppstore } from "react-icons/io";
import * as XLSX from 'xlsx';

const API_BASE = "http://localhost:5000/api";

const DashboardBox = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/super-admin/stats`)
      .then(r => r.json())
      .then(res => {
        if (res.success) setStats(res.data.counts);
      })
      .catch(err => console.error("Error fetching stats", err))
      .finally(() => setLoading(false));
  }, []);

  const rows = [
    {
      heading: 'Schools',
      boxes: [
        { number: stats?.schools.total || 0, icon: <FaSchool />, label: 'Total School', gradient: 'linear-gradient(135deg, #dd850aff, #fbc983ff)' },
        { number: stats?.schools.active || 0, icon: <FaSchool />, label: 'Total School Active', gradient: 'linear-gradient(135deg, #dd850aff, #fbc983ff)' },
        { number: stats?.schools.inactive || 0, icon: <FaSchool />, label: 'Total School InActive', gradient: 'linear-gradient(135deg, #dd850aff, #fbc983ff)' }
      ]
    },
    {
      heading: 'Students',
      boxes: [
        { number: stats?.students.total || 0, icon: <PiStudentFill />, label: 'Total Student', gradient: 'linear-gradient(135deg, #34C759, #7ED957)' },
        { number: stats?.students.active || 0, icon: <PiStudentFill />, label: 'Total Student Active', gradient: 'linear-gradient(135deg, #34C759, #7ED957)' },
        { number: stats?.students.inactive || 0, icon: <PiStudentFill />, label: 'Total Student InActive', gradient: 'linear-gradient(135deg, #34C759, #7ED957)' }
      ]
    },
    {
      heading: 'Staff',
      boxes: [
        { number: stats?.staff.total || 0, icon: <MdEmojiPeople />, label: 'Total Staff', gradient: 'linear-gradient(135deg, #8E34EF, #C58AF9)' },
        { number: stats?.staff.active || 0, icon: <MdEmojiPeople />, label: 'Total Staff Active', gradient: 'linear-gradient(135deg, #8E34EF, #C58AF9)' },
        { number: stats?.staff.inactive || 0, icon: <MdEmojiPeople />, label: 'Total Staff InActive', gradient: 'linear-gradient(135deg, #8E34EF, #C58AF9)' }
      ]
    }
  ];

  const handleDownload = () => {
    const reportData = [
      ['Dashboard Report', '', `Generated: ${new Date().toLocaleString()}`],
      ['', '', ''],
    ];

    rows.forEach((row, rowIndex) => {
      reportData.push([row.heading, '', '']);
      reportData.push(['Label', 'Number', '']);
      row.boxes.forEach(box => {
        reportData.push([box.label, box.number, '']);
      });
      if (rowIndex < rows.length - 1) reportData.push(['', '', '']);
    });

    const ws = XLSX.utils.aoa_to_sheet(reportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Dashboard Report');
    const fileName = `Dashboard_Report_${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(wb, fileName);
  };

  if (loading) return <div className="dashboard-container">Loading Stats...</div>;

  return (
    <div className="dashboard-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <h1 style={{ margin: 0, color: '#004585' }}>SuperAdmin Insights</h1>
        <button onClick={handleDownload} className="download-button">Download Excel Report</button>
      </div>

      {rows.map((row, rowIndex) => (
        <div key={rowIndex} className="dashboard-row">
          <h2 className="row-heading">{row.heading}</h2>
          <div className="row-boxes">
            {row.boxes.map((box, boxIndex) => (
              <div key={boxIndex} className="dashboard-box" style={{ '--box-gradient': box.gradient }}>
                <div className="box-left">
                  <div className="box-number">{box.number}</div>
                  <div className="box-label">{box.label}</div>
                </div>
                <div className="box-right">
                  <div className="box-icon-circle">
                    <span className="box-icon">{box.icon}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default DashboardBox;