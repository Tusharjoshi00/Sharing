import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  CreditCard,
  ArrowUpRight,
  ArrowDownLeft,
  Download,
  Search,
  Calendar,
  Wallet,
  History,
  Info,
  X
} from 'lucide-react';
import autoTable from 'jspdf-autotable';
import jsPDF from 'jspdf';
import * as XLSX from 'xlsx';
import './SmsLedger.css';

const SmsReportLedger = () => {
  const [ledgerData, setLedgerData] = useState([]);
  const [summary, setSummary] = useState({ totalCredit: 0, totalDebit: 0, balance: 0 });
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
  const schoolId = localStorage.getItem('schoolId');

  useEffect(() => {
    fetchLedger();
  }, []);

  const fetchLedger = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/api/sms/ledger/${schoolId}`);
      if (res.data.success) {
        setLedgerData(res.data.ledger || []);
        setSummary(res.data.summary);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredData = ledgerData.filter(item =>
    item.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const exportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(filteredData.map(r => ({
      Date: new Date(r.date).toLocaleDateString(),
      Description: r.description,
      Credit: r.credit,
      Debit: r.debit
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "SMS Ledger");
    XLSX.writeFile(wb, "SMS_Financial_Ledger.xlsx");
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("SMS Credit Ledger History", 14, 15);
    autoTable(doc, {
      head: [["Date", "Description", "Credit", "Debit"]],
      body: filteredData.map(row => [
        new Date(row.date).toLocaleDateString(),
        row.description,
        row.credit,
        row.debit
      ]),
      startY: 20,
      theme: 'striped',
      headStyles: { fillColor: [79, 70, 229] }
    });
    doc.save("SMS_Ledger_Report.pdf");
  };

  return (
    <div className="sp-dashboard-container">
      <div className="sp-page-header">
        <div className="sp-header-content">
          <div>
            <h1>Financial Ledger</h1>
            <p className="sp-subtitle">Monitor SMS credit allocations and usage</p>
          </div>
          <div className="sp-header-actions">
            <button className="sp-btn-secondary" onClick={exportExcel}>
              <Download size={18} /> Excel
            </button>
            <button className="sp-btn-primary" onClick={exportPDF}>
              <Download size={18} /> PDF Report
            </button>
          </div>
        </div>
      </div>

      <div className="sp-stats-grid">
        <div className="sp-stat-card">
          <div className="sp-stat-icon sp-bg-success">
            <ArrowUpRight size={24} />
          </div>
          <div className="sp-stat-details">
            <span className="sp-stat-label">Total Credits Added</span>
            <span className="sp-stat-value">{summary.totalCredit}</span>
          </div>
        </div>
        <div className="sp-stat-card">
          <div className="sp-stat-icon sp-bg-danger">
            <ArrowDownLeft size={24} />
          </div>
          <div className="sp-stat-details">
            <span className="sp-stat-label">Total Usage</span>
            <span className="sp-stat-value">{summary.totalDebit}</span>
          </div>
        </div>
        <div className="sp-stat-card highlighted">
          <div className="sp-stat-icon sp-bg-primary">
            <Wallet size={24} />
          </div>
          <div className="sp-stat-details">
            <span className="sp-stat-label">Current Balance</span>
            <span className="sp-stat-value">{summary.balance}</span>
          </div>
        </div>
      </div>

      <div className="sp-card mt-32">
        <div className="sp-card-header">
          <h2><History size={20} className="sp-icon-primary" /> Transaction History</h2>
          <div className="sp-search-bar">
            <Search size={18} className="sp-search-icon" />
            <input
              type="text"
              placeholder="Filter by description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="sp-table-container">
          <table className="sp-table">
            <thead>
              <tr>
                <th>Transaction Date</th>
                <th>Description</th>
                <th>Usage (-)</th>
                <th>Addition (+)</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="5" className="sp-loader-cell">Loading transactions...</td></tr>
              ) : filteredData.length === 0 ? (
                <tr><td colSpan="5" className="sp-empty-cell">No transactions found</td></tr>
              ) : (
                filteredData.map((row) => (
                  <tr key={row._id}>
                    <td className="sp-date-cell">
                      <Calendar size={14} /> {new Date(row.date).toLocaleDateString()}
                    </td>
                    <td className="sp-desc-cell">{row.description}</td>
                    <td className="sp-debit-cell text-red">{row.debit > 0 ? `-${row.debit}` : '-'}</td>
                    <td className="sp-credit-cell text-green">{row.credit > 0 ? `+${row.credit}` : '-'}</td>
                    <td><span className="sp-badge success">COMPLETED</span></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SmsReportLedger;