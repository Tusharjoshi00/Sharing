// ChartComponent2.jsx
import React, { useState, useEffect } from 'react';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import * as XLSX from 'xlsx';
import './ChartComponent2.css';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const API_BASE = "http://localhost:5000/api";

const ChartComponent2 = () => {
  const [erpStats, setErpStats] = useState({ using: 0, notUsing: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/super-admin/stats`)
      .then(r => r.json())
      .then(res => {
        if (res.success) setErpStats(res.data.charts.erpUsage);
      })
      .catch(err => console.error("Error fetching stats", err))
      .finally(() => setLoading(false));
  }, []);

  const data = {
    labels: ['Using ERP', 'Not Using ERP'],
    datasets: [
      {
        label: 'Schools',
        data: [erpStats.using, erpStats.notUsing],
        backgroundColor: ['#27ae60', '#e74c3c'],
        borderRadius: 8,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      title: { display: true, text: 'ERP Adoption Analysis' },
    },
    scales: {
      y: { beginAtZero: true, title: { display: true, text: 'Count' } },
    },
  };

  if (loading) return null;

  return (
    <div className="cc2-container12" style={{ marginTop: '30px' }}>
      <div className="cc2-chart-wrapper12">
        <Bar options={options} data={data} height={300} />
        <div style={{ textAlign: 'center', marginTop: '15px', color: '#64748b', fontWeight: '500' }}>
          System-wide ERP Usage: {erpStats.using} Active Schools
        </div>
      </div>
    </div>
  );
};

export default ChartComponent2;