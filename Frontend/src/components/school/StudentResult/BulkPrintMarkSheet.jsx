import React, { useState, useEffect } from "react";
import SingleMarkSheet from "./SingleMarkSheet";
import { Printer, ArrowLeft, FileText, Loader2 } from "lucide-react";
import "./MarkSheet.css"; // Reuse marksheet styles
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { toast } from "react-toastify";

const BulkPrintMarkSheet = () => {
  const [studentIds, setStudentIds] = useState([]);
  const [printConfig, setPrintConfig] = useState(null);
  const [isExporting, setIsExporting] = useState(false);
  const schoolId = sessionStorage.getItem("schoolId") || localStorage.getItem("schoolId");

  useEffect(() => {
    const stored = sessionStorage.getItem("bulkPrintIds");
    if (stored) {
      const ids = JSON.parse(stored);
      setStudentIds(ids);

      const storedConfig = sessionStorage.getItem("bulkPrintConfig");
      if (storedConfig) {
        setPrintConfig(JSON.parse(storedConfig));
      }

      // Check if auto-download is requested
      const params = new URLSearchParams(window.location.search);
      if (params.get("action") === "download") {
        // Wait for components to potentially load data before starting export
        // Note: This is a bit tricky since SingleMarkSheet fetches its own data.
        // A better way would be a 2-second delay or checking a "loaded" state.
        setTimeout(() => {
          handleDownloadPDF();
        }, 3000);
      }
    }
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = async () => {
    if (isExporting) return;

    const sheets = document.querySelectorAll(".single-marksheet-printable");
    if (sheets.length === 0) {
      toast.error("No marksheets found to export");
      return;
    }

    try {
      setIsExporting(true);
      const pdf = new jsPDF("p", "mm", "a4");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      for (let i = 0; i < sheets.length; i++) {
        if (i > 0) pdf.addPage();

        const canvas = await html2canvas(sheets[i], {
          scale: 2, // Higher quality
          useCORS: true,
          logging: false,
        });

        const imgData = canvas.toDataURL("image/png");
        const imgWidth = pdfWidth;
        const imgHeight = (canvas.height * pdfWidth) / canvas.width;

        // If sheet is taller than page, it might need scaling down or multiple pages 
        // Header/Footer usually fit on one A4.
        pdf.addImage(imgData, "PNG", 0, 0, imgWidth, imgHeight);
      }

      pdf.save(`Bulk_Marksheets_${new Date().getTime()}.pdf`);
      toast.success("PDF exported successfully!");
    } catch (error) {
      console.error("PDF Export Error:", error);
      toast.error("Failed to generate PDF");
    } finally {
      setIsExporting(false);
    }
  };

  if (studentIds.length === 0) {
    return <div className="no-data">No students selected for printing.</div>;
  }

  return (
    <div className="bulk-print-wrapper marksheet-outer">
      <div className="bulk-actions no-print" style={{
        padding: '20px',
        textAlign: 'center',
        background: 'white',
        borderBottom: '1px solid #e2e8f0',
        marginBottom: '20px',
        position: 'sticky',
        top: '80px', // Below the main header
        zIndex: 50
      }}>
        <button onClick={handlePrint} className="print-btn-static" style={{
          background: '#2563eb', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', marginRight: '10px', cursor: 'pointer',
          display: 'inline-flex', alignItems: 'center', gap: '8px'
        }}>
          <Printer size={18} /> Print All ({studentIds.length})
        </button>

        <button onClick={handleDownloadPDF} disabled={isExporting} style={{
          background: '#4b5563', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer',
          display: 'inline-flex', alignItems: 'center', gap: '8px'
        }}>
          {isExporting ? <Loader2 className="animate-spin" size={18} /> : <FileText size={18} />}
          {isExporting ? "Generating PDF..." : "Export as PDF"}
        </button>
      </div>

      <div className="all-sheets-container">
        {studentIds.map((id, index) => (
          <div key={id} className={`sheet-wrapper ${index > 0 ? 'page-break' : ''} single-marksheet-printable`}>
            <SingleMarkSheet studentId={id} schoolId={schoolId} printConfig={printConfig} />
          </div>
        ))}
      </div>

      <style>{`
        @media print {
          .no-print { display: none !important; }
          .marksheet-outer { padding: 0 !important; background: white !important; margin: 0 !important; width: 100% !important; }
          .page-break { page-break-before: always; }
          .marksheet-container { box-shadow: none !important; border: none !important; margin: 0 !important; }
        }
        .sheet-wrapper {
          margin-bottom: 50px;
          background: white;
          width: fit-content;
          margin-left: auto;
          margin-right: auto;
        }
        @media print {
          .sheet-wrapper { margin-bottom: 0; width: 100%; }
        }
      `}</style>
    </div>
  );
};

export default BulkPrintMarkSheet;
