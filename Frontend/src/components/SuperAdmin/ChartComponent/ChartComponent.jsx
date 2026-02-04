// ChartComponent.jsx
import React, { useState, useEffect, useMemo } from 'react';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import * as XLSX from 'xlsx';
import './ChartComponent.css';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const API_BASE = "http://localhost:5000/api";

const ChartComponent = () => {
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetch(`${API_BASE}/super-admin/stats`)
      .then(r => r.json())
      .then(res => {
        if (res.success) setChartData(res.data.charts.enrollment);
      })
      .catch(err => console.error("Error fetching stats", err))
      .finally(() => setLoading(false));
  }, []);

  const filteredData = useMemo(() => {
    if (!searchTerm) return chartData;
    return chartData.filter(item => item.name.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [chartData, searchTerm]);

  const data = {
    labels: ['Session 2023-24', 'Session 2024-25'],
    datasets: filteredData.map((item, index) => ({
      label: item.name,
      data: item.data,
      backgroundColor: `hsl(${(index * 60) % 360}, 70%, 50%)`,
      borderColor: `hsl(${(index * 60) % 360}, 70%, 30%)`,
      borderWidth: 1,
    })),
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top' },
      title: { display: true, text: 'Session-Wise Student Enrollment' },
    },
    scales: {
      y: { beginAtZero: true, title: { display: true, text: 'Students' } },
      x: { title: { display: true, text: 'Academic Sessions' } },
    },
  };

  const handleDownload = () => {
    const reportData = [
      ['Enrollment Report', '', ''],
      ['Generated On:', new Date().toLocaleString(), ''],
      ['', '', ''],
      ['School Name', '2023-24', '2024-25'],
      ...filteredData.map(item => [item.name, item.data[0], item.data[1]]),
    ];

    const ws = XLSX.utils.aoa_to_sheet(reportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Enrollment Report');
    XLSX.writeFile(wb, `Enrollment_Report_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  if (loading) return <div className="cc-container11">Loading Charts...</div>;

  return (
    <div className="cc-container11">
      <div className="cc-search-form11">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Filter schools in chart..."
          className="cc-school-input11"
        />
        <button onClick={handleDownload} className="cc-download-button11" style={{ marginLeft: '10px' }}>
          Download Data
        </button>
      </div>

      <div className="cc-chart-wrapper11">
        <Bar options={options} data={data} height={400} />
      </div>
    </div>
  );
};

export default ChartComponent;