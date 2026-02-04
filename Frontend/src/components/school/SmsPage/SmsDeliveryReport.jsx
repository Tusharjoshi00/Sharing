import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  BarChart3,
  Search,
  FileText,
  Download,
  Calendar,
  Layers,
  ChevronRight,
  Info,
  X
} from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import './SmsReports.css';

const SmsDeliveryReport = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
  const schoolId = localStorage.getItem('schoolId');

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/api/sms/history/${schoolId}`);
      if (res.data.success) {
        setHistory(res.data.history || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredData = history.filter(item =>
    item.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.recipientType.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("SMS Dispatch History Report", 14, 20);
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 28);

    autoTable(doc, {
      head: [["Date", "Type", "Reach", "Credits", "Message Preview"]],
      body: filteredData.map(item => [
        new Date(item.date).toLocaleDateString(),
        item.recipientType,
        item.studentCount,
        item.msgCount,
        item.message.substring(0, 50) + "..."
      ]),
      startY: 35,
      theme: 'grid',
      headStyles: { fillColor: [79, 70, 229] }
    });

    doc.save(`SMS_History_Report.pdf`);
  };

  return (
    <div className="sp-dashboard-container">
      <div className="sp-page-header">
        <div className="sp-header-content">
          <div>
            <h1>Dispatch History</h1>
            <p className="sp-subtitle">Audit trail of all broadcasted institutional messages</p>
          </div>
          <div className="sp-header-actions">
            <button className="sp-btn-secondary" onClick={exportPDF}>
              <Download size={18} /> Export PDF
            </button>
          </div>
        </div>
      </div>

      <div className="sp-card">
        <div className="sp-card-header">
          <h2><BarChart3 size={20} className="sp-icon-primary" /> Delivery Analytics</h2>
          <div className="sp-search-bar">
            <Search size={18} className="sp-search-icon" />
            <input
              type="text"
              placeholder="Search content or target..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="sp-table-container">
          <table className="sp-table">
            <thead>
              <tr>
                <th>Dispatch Date</th>
                <th>Target Type</th>
                <th>Audience</th>
                <th>Credits Used</th>
                <th>Message Content</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6" className="sp-loader-cell">Fetching records...</td></tr>
              ) : filteredData.length === 0 ? (
                <tr><td colSpan="6" className="sp-empty-cell">No history found</td></tr>
              ) : (
                filteredData.map(row => (
                  <tr key={row._id}>
                    <td className="sp-date-cell">
                      <Calendar size={14} /> {new Date(row.date).toLocaleDateString()}
                    </td>
                    <td><span className={`sp-badge ${row.recipientType.toLowerCase()}`}>{row.recipientType}</span></td>
                    <td className="sp-count-cell">{row.studentCount} recipients</td>
                    <td className="sp-credit-cell">{row.msgCount}</td>
                    <td className="sp-msg-preview">{row.message.substring(0, 60)}...</td>
                    <td>
                      <button className="sp-btn-icon" onClick={() => setSelectedRow(row)}>
                        <Info size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedRow && (
        <div className="sp-modal-overlay" onClick={() => setSelectedRow(null)}>
          <div className="sp-modal" onClick={e => e.stopPropagation()}>
            <div className="sp-modal-header">
              <h3>Detailed Dispatch Log</h3>
              <button onClick={() => setSelectedRow(null)}><X size={20} /></button>
            </div>
            <div className="sp-modal-body">
              <div className="sp-detail-grid">
                <div className="sp-detail-item">
                  <label>Full Message</label>
                  <p className="sp-message-box">{selectedRow.message}</p>
                </div>
                <div className="sp-meta-grid">
                  <div>
                    <label>Targets</label>
                    <p>{selectedRow.studentCount} Contacts</p>
                  </div>
                  <div>
                    <label>Dispatch Date</label>
                    <p>{new Date(selectedRow.date).toLocaleString()}</p>
                  </div>
                  <div>
                    <label>Total Credits</label>
                    <p>{selectedRow.msgCount} Units</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SmsDeliveryReport;