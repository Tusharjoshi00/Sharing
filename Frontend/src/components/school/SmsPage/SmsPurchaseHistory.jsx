import React, { useState } from 'react';
import './SmsReports.css';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const SmsPurchaseHistory = () => {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const masterData = [
    { id: 1, message: "Dear Parent, Received payment of Rs.0 in favour of fee by Cash via Receipt No. 00155. Regards, MITTSURE", studentCount: 1, msgCount: 1, date: "20/Jan/2026 10:33 AM" },
    { id: 2, message: "Dear Parent, Received payment of Rs.0 in favour of fee by Cash via Receipt No. 00154. Regards, MITTSURE", studentCount: 1, msgCount: 1, date: "20/Jan/2026 10:32 AM" },
    { id: 3, message: "Dear Parent, Received payment of Rs.350 in favour of fee by Cash via Receipt No. 00153. Regards, MITTSURE", studentCount: 1, msgCount: 1, date: "20/Jan/2026 10:29 AM" },
    { id: 4, message: "Sample record from another day", studentCount: 1, msgCount: 1, date: "18/Jan/2026 09:00 AM" },
  ];

  const [filteredData, setFilteredData] = useState(masterData);

  // ✅ POPUP STATES
  const [showPopup, setShowPopup] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);

  const openPopup = (row) => {
    setSelectedRow(row);
    setShowPopup(true);
  };

  const closePopup = () => {
    setShowPopup(false);
    setSelectedRow(null);
  };

  const convertToSearchableDate = (dateStr) => {
    const months = { Jan: '01', Feb: '02', Mar: '03', Apr: '04', May: '05', Jun: '06', Jul: '07', Aug: '08', Sep: '09', Oct: '10', Nov: '11', Dec: '12' };
    const parts = dateStr.split(' ')[0].split('/');
    return `${parts[2]}-${months[parts[1]]}-${parts[0].padStart(2, '0')}`;
  };

  const handleSearch = () => {
    const filtered = masterData.filter(item => {
      const itemDate = convertToSearchableDate(item.date);
      return itemDate >= startDate && itemDate <= endDate;
    });
    setFilteredData(filtered);
  };

  const exportPDF = () => {
    const doc = new jsPDF('l', 'mm', 'a4');
    doc.text("SMS Delivery Report", 14, 15);
    autoTable(doc, {
      head: [['Message', 'Student Count', 'Msg Count', 'Date']],
      body: filteredData.map(item => [item.message, item.studentCount, item.msgCount, item.date]),
      startY: 20,
      styles: { fontSize: 8 },
      columnStyles: { 0: { cellWidth: 120 } }
    });
    doc.save("SMS_Delivery_Report.pdf");
  };

  return (
    <div className="sms-page">
      <div className="report-header-line">
        <div className="header-left">
          <span className="header-icon">📊</span>
          <span style={{ fontWeight: 'bold' }}>SMS Delivery Report</span>
        </div>
      </div>

      <div className="sms-container">
        <div className="filter-row">
          <div className="form-group">
            <label>Start Date</label>
            <input type="date" className="form-control" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </div>
          <div className="form-group">
            <label>End Date</label>
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} 
              style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ddd', width: '200px' }} />
          </div>

          <button className="btn-action search" onClick={handleSearch}>🔍 Search</button>
          <button className="btn-action pdf-btn" onClick={exportPDF}>📄 PDF</button>
        </div>

        <div className="table-wrapper">
          <table className="report-table">
            <thead>
              <tr>
                <th>Message</th>
                <th>Student Count</th>
                <th>Message Count</th>
                <th>Date</th>
                <th>Detail</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.length > 0 ? (
                filteredData.map(item => (
                  <tr key={item.id}>
                    <td style={{ textAlign: 'left', padding: '10px' }}>{item.message}</td>
                    <td>{item.studentCount}</td>
                    <td>{item.msgCount}</td>
                    <td>{item.date}</td>
                    <td>
                      <button
                        onClick={() => openPopup(item)}
                        style={{ background: '#2196f3', color: '#fff', border: 'none', padding: '6px 10px', borderRadius: '4px', cursor: 'pointer' }}
                      >
                        ℹ️ Detail
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" style={{ padding: '40px', textAlign: 'center' }}>
                    No records found for the selected dates.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ✅ DETAIL POPUP */}
      {showPopup && selectedRow && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: 'rgba(0,0,0,0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999
          }}
          onClick={closePopup}
        >
          <div
            style={{ background: '#fff', width: '450px', padding: '20px', borderRadius: '8px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <h3>SMS Detail</h3>
              <span style={{ cursor: 'pointer', color: 'red' }} onClick={closePopup}>✖</span>
            </div>

            <p><strong>Message:</strong><br />{selectedRow.message}</p>
            <p><strong>Student Count:</strong> {selectedRow.studentCount}</p>
            <p><strong>Message Count:</strong> {selectedRow.msgCount}</p>
            <p><strong>Date:</strong> {selectedRow.date}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default SmsPurchaseHistory;
