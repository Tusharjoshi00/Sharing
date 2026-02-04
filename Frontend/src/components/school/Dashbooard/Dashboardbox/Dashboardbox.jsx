import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Dashboardbox.css';
import { FaUserGraduate } from "react-icons/fa";
import { FaMoneyBill } from "react-icons/fa";
import { GiMoneyStack } from "react-icons/gi";
import { GiTeacher } from "react-icons/gi";
import { MdCoPresent } from "react-icons/md";
import { RiPresentationFill } from "react-icons/ri";
import { FaSms } from "react-icons/fa";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

const DashboardBox = () => {
  const [stats, setStats] = useState({
    students: 0,
    staff: 0,
    fees: 0,
    studentPresence: '0%',
    staffPresence: '0%',
    sms: 0
  });
  const [loading, setLoading] = useState(true);

  const schoolId = localStorage.getItem('schoolId');
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (schoolId && token) {
      fetchStats();
    }
  }, [schoolId, token]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE}/api/dashboard/stats`, {
        params: { schoolId },
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.data.success) {
        setStats(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const boxes = [
    { number: stats.students, icon: <FaUserGraduate />, label: 'Students', gradient: 'linear-gradient(135deg, #dd850aff, #fbc983ff)' },
    { number: stats.staff, icon: <GiTeacher />, label: 'Staff', gradient: 'linear-gradient(135deg, #8E34EF, #C58AF9)' },
    { number: stats.fees, icon: <GiMoneyStack />, label: 'Fees', gradient: 'linear-gradient(135deg, #00C7BE, #5EE8D4)' },
    { number: stats.studentPresence, icon: <MdCoPresent />, label: 'Student Presence', gradient: 'linear-gradient(135deg, #00C7BE, #5EE8D4)' },
    { number: stats.staffPresence, icon: <RiPresentationFill />, label: 'Staff Presence', gradient: 'linear-gradient(135deg, #00C7BE, #5EE8D4)' },
    { number: stats.sms, icon: <FaSms />, label: 'SMS', gradient: 'linear-gradient(135deg, #34C759, #7ED957)' },
  ];

  return (
    <div className="db-container1">
      {boxes.map((box, index) => (
        <div key={index} className="db-box1" style={{ '--box-gradient': box.gradient, opacity: loading ? 0.7 : 1 }}>
          <div className="db-left1">
            <div className="db-number1">{loading ? '...' : box.number}</div>
            <div className="db-label1">{box.label}</div>
          </div>
          <div className="db-right1">
            <div className="db-icon-circle1">
              <span className="db-icon1">{box.icon}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default DashboardBox;