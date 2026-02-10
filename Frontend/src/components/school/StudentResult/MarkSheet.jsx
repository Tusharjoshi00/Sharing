import React from "react";
import { useParams } from "react-router-dom";
import { Printer } from "lucide-react";
import "./MarkSheet.css";
import SingleMarkSheet from "./SingleMarkSheet";

const MarkSheet = () => {
  const { id } = useParams(); // studentDetail _id
  const schoolId = sessionStorage.getItem("schoolId") || localStorage.getItem("schoolId");

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="marksheet-outer">
      <div className="no-print" style={{ padding: '20px', display: 'flex', justifyContent: 'center' }}>
        <button className="print-btn-static" onClick={handlePrint} style={{
          background: '#2563eb', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px'
        }}>
          <Printer size={18} /> Print Marksheet
        </button>
      </div>
      <SingleMarkSheet studentId={id} schoolId={schoolId} />

      <style>{`
        @media print {
          .no-print { display: none !important; }
          .marksheet-outer { padding: 0 !important; background: white !important; }
          .marksheet-container { box-shadow: none !important; border: none !important; }
        }
      `}</style>
    </div>
  );
};

export default MarkSheet;
