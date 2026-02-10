import React from "react";
import "./ComplexMarkSheet.css";


const ComplexMarkSheet = ({ student, performance, examSetting, schoolInfo }) => {
  const { basic = {}, parents = {} } = student;
  const design = examSetting?.marksheetDesign || {};

  // Group performance by term and subject, and identify all exams per term
  const transformData = () => {
    const data = {};
    const terms = new Set();
    const subjects = new Set();
    const coScholastic = [];
    const termExams = {}; // { "Term 1": Set("PT1", "Half Yearly") }

    performance.forEach(record => {
      const { subject, term, examName, marks, subjectArea } = record;

      // Separate co-scholastic subjects
      if (subjectArea?.toLowerCase() === "co-scholastic") {
        coScholastic.push(record);
        return;
      }

      // Track Terms and Subjects
      terms.add(term);
      subjects.add(subject);

      // Track Exams per Term
      if (!termExams[term]) {
        termExams[term] = new Set();
      }
      termExams[term].add(examName);

      // Build scholastic data structure
      if (!data[subject]) data[subject] = {};
      if (!data[subject][term]) data[subject][term] = {};

      data[subject][term][examName] = {
        marks: marks || 0,
        maxMarks: 100, // Ideally should come from record or setting, defaulting to 100 or '?'
        status: record.status || 'MARKS'
      };
    });

    // Convert Sets to Arrays
    const sortedTerms = Array.from(terms).sort();
    const sortedSubjects = Array.from(subjects).sort();
    const finalTermExams = {};

    sortedTerms.forEach(t => {
      // Sort exams if possible. 
      // We can try to prioritize "Mid-Term", "Half-Yearly", "Annual" at the end if we want, 
      // or just alphabetical. Let's do a basic sort or keep insertion order if Set preserved it (it usually does).
      finalTermExams[t] = Array.from(termExams[t] || []);
    });

    return {
      scholastic: data,
      terms: sortedTerms,
      subjects: sortedSubjects,
      coScholastic,
      termExams: finalTermExams
    };
  };

  const { scholastic, terms, subjects, coScholastic, termExams } = transformData();

  // Calculate totals for a term
  const calculateTermTotal = (subject, term) => {
    const termData = scholastic[subject]?.[term] || {};
    let total = 0;
    let maxTotal = 0;

    // Sum up marks for all known exams in this term
    const examsInTerm = termExams[term] || [];
    examsInTerm.forEach(examName => {
      const examRecord = termData[examName];
      if (examRecord) {
        total += Number(examRecord.marks) || 0;
        // For now assuming 100 if maxMarks missing, but we should try to be smarter if possible
        // If the record exists, we use its maxMarks if we had it. 
        // Since we stored 100 default earlier, it will be 100.
        maxTotal += Number(examRecord.maxMarks) || 100;
      }
    });

    return { total, maxTotal };
  };

  // Calculate final total across all terms
  const calculateFinalTotal = (subject) => {
    let grandTotal = 0;
    let grandMaxTotal = 0;

    terms.forEach(term => {
      const { total, maxTotal } = calculateTermTotal(subject, term);
      grandTotal += total;
      grandMaxTotal += maxTotal;
    });

    return { grandTotal, grandMaxTotal };
  };

  // Calculate overall percentage and result
  const calculateOverallResult = () => {
    let allGrandTotal = 0;
    let allGrandMaxTotal = 0;

    subjects.forEach(subject => {
      const { grandTotal, grandMaxTotal } = calculateFinalTotal(subject);
      allGrandTotal += grandTotal;
      allGrandMaxTotal += grandMaxTotal;
    });

    const percentage = allGrandMaxTotal > 0 ? (allGrandTotal / allGrandMaxTotal) * 100 : 0;
    const passingPercentage = examSetting?.marksDetails?.passingPercentage || 33;
    const result = percentage >= passingPercentage ? "PASS" : "FAIL";

    return { percentage: percentage.toFixed(2), result };
  };

  const { percentage: overallPercentage, result: overallResult } = calculateOverallResult();

  return (
    <div className="marksheet-container printable-sheet complex-marksheet">
      {/* Header */}
      <div className="marksheet-header">
        {examSetting?.headerDetails?.applySchoolHeader !== 'No' && schoolInfo && (
          <>
            <h1 className="school-name">{schoolInfo.schoolName}</h1>
            <p className="school-address">
              {schoolInfo.address?.line1} {schoolInfo.address?.line2}, {schoolInfo.address?.district}, {schoolInfo.address?.state} - {schoolInfo.address?.pincode}
            </p>
          </>
        )}
        <div className="dynamic-headers">
          {examSetting?.headerDetails?.headerLine1 && <div className="h-line1">{examSetting.headerDetails.headerLine1}</div>}
          {examSetting?.headerDetails?.headerLine2 && <div className="h-line2">{examSetting.headerDetails.headerLine2}</div>}
          {examSetting?.headerDetails?.headerLine3 && <div className="h-line3">{examSetting.headerDetails.headerLine3}</div>}
        </div>
        <h2 className="exam-title">
          {examSetting?.headerDetails?.allowExamFullName === "Yes"
            ? "ACADEMIC PROGRESS REPORT"
            : "PROGRESS REPORT"}
        </h2>
      </div>

      {/* Student Info Grid with Photo */}
      <div className="student-info-grid" style={{ display: 'flex', alignItems: 'flex-start', gap: '20px' }}>
        {/* Student Image */}
        {examSetting?.headerDetails?.showStudentImage === "Yes" && basic.photo && (
          <div style={{ minWidth: '100px', maxWidth: '120px' }}>
            <img
              src={basic.photo}
              alt="Student"
              style={{
                width: '100%',
                height: 'auto',
                border: '2px solid #ddd',
                borderRadius: '8px'
              }}
            />
          </div>
        )}
        <div style={{ flex: 1 }}>
          <div className="info-grid">
            <div className="info-row">
              <span className="info-label">Admn.No.:</span>
              <span>{basic.admissionNo}</span>
            </div>
            <div className="info-row">
              <span className="info-label">S.No:</span>
              <span>{basic.rollNo || "N/A"}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Class / Section:</span>
              <span>{basic.class}-{basic.section}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="student-info-complex">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '15px' }}>
          <div className="info-item">
            <span className="info-label">Student Name:</span>
            <span>{basic.name || `${basic.firstName || ''} ${basic.lastName || ''}`.trim() || 'N/A'}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Father's Name:</span>
            <span>{parents.father?.name || 'N/A'}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Class:</span>
            <span>{basic.class || 'N/A'}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Roll No:</span>
            <span>{basic.rollNo || 'N/A'}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Mother's Name:</span>
            <span>{parents.mother?.name || student.guardians?.mother?.name}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Date of Birth:</span>
            <span>{basic.dob ? new Date(basic.dob).toLocaleDateString() : "N/A"}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Contact No.:</span>
            <span>{basic.mobile || basic.fatherMobile || "N/A"}</span>
          </div>
        </div>
      </div>

      {/* Complex Multi-Term Table */}
      {subjects.length > 0 && (
        <table className="complex-marks-table">
          <thead style={{
            backgroundColor: design.tableHeader?.bgColor || "#0000ff",
            color: design.tableHeader?.fontColor || "#ffffff",
          }}>
            <tr>
              <th rowSpan="2" className="subject-col">SUBJECT</th>
              {terms.map((term, idx) => (
                <th key={idx} colSpan={(termExams[term]?.length || 0) + 1} className="term-header">
                  {term}
                </th>
              ))}
              <th rowSpan="2" className="final-col">Final Total</th>
            </tr>
            <tr>
              {terms.map((term, idx) => (
                <React.Fragment key={idx}>
                  {/* Dynamic Exam Headers */}
                  {(termExams[term] || []).map((examName, exIdx) => (
                    <th key={exIdx} className="sub-header">{examName}</th>
                  ))}
                  <th className="sub-header">Total</th>
                </React.Fragment>
              ))}
            </tr>
          </thead>
          <tbody>
            {subjects.map((subject, idx) => (
              <tr key={idx}>
                <td className="subject-name">{subject}</td>
                {terms.map((term, termIdx) => {
                  const termData = scholastic[subject]?.[term] || {};
                  const { total, maxTotal } = calculateTermTotal(subject, term);

                  return (
                    <React.Fragment key={termIdx}>
                      {/* Dynamic Exam Cells */}
                      {(termExams[term] || []).map((examName, exIdx) => {
                        const record = termData[examName];
                        return (
                          <td key={exIdx}>
                            {record ? record.marks : "-"}
                          </td>
                        );
                      })}
                      <td className="total-cell">{total}</td>
                    </React.Fragment>
                  );
                })}
                <td className="final-total-cell">
                  {(() => {
                    const { grandTotal } = calculateFinalTotal(subject);
                    return grandTotal;
                  })()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Co-Scholastic Grid */}
      {coScholastic.length > 0 && (
        <div className="co-scholastic-section">
          <table className="co-scholastic-table">
            <thead>
              <tr>
                <th>Subject</th>
                <th>Grade</th>
                <th>Subject</th>
                <th>Grade</th>
                <th>Subject</th>
                <th>Grade</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                {coScholastic.slice(0, 3).map((record, idx) => (
                  <React.Fragment key={idx}>
                    <td>{record.subject}</td>
                    <td>{record.grade || "—"}</td>
                  </React.Fragment>
                ))}
                {/* Fill empty cells if less than 3 subjects */}
                {Array.from({ length: Math.max(0, 3 - coScholastic.length) }).map((_, idx) => (
                  <React.Fragment key={`empty-${idx}`}>
                    <td></td>
                    <td></td>
                  </React.Fragment>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}

      <div className="footer-section">
        <div className="footer-row">
          <div className="footer-item">
            <span className="footer-label">REMARKS:</span>
            <span>GOOD</span>
          </div>
          <div className="footer-item">
            <span className="footer-label">RESULT:</span>
            <span style={{ color: overallResult === "PASS" ? "green" : "red", fontWeight: "bold" }}>
              {overallResult}
            </span>
          </div>
          <div className="footer-item">
            <span className="footer-label">PERCENTAGE:</span>
            <span>{overallPercentage}%</span>
          </div>
          {/* Old calculation removed, now using calculated values */}
          <div className="footer-item" style={{ display: 'none' }}>
            <span className="footer-label">OLD_PERCENTAGE:</span>
            <span>
              {(() => {
                let allGrandTotal = 0;
                let allGrandMaxTotal = 0;
                subjects.forEach(subject => {
                  const { grandTotal, grandMaxTotal } = calculateFinalTotal(subject);
                  allGrandTotal += grandTotal;
                  allGrandMaxTotal += grandMaxTotal;
                });

                // OLD CODE - NOW HANDLED ABOVE
              })()}
            </span>
          </div>
          <div className="footer-item">
            <span className="footer-label">ATTENDANCE:</span>
            <span>—</span>
          </div>
        </div> {/* closes footer-row */}

        <div className="signatures-container">
          {(() => {
            const sigs = examSetting?.signatureDetails || {};
            const signatureList = [];
            if (sigs.teacher) signatureList.push({ ...sigs.teacher, label: sigs.teacher.signName || 'Class Teacher' });
            if (sigs.others) sigs.others.forEach(s => signatureList.push({ ...s, label: s.signName }));

            return signatureList.sort((a, b) => a.rank - b.rank).map((sig, idx) => (
              <div key={idx} className={`signature-block align-${sig.alignment?.toLowerCase() || 'center'}`}>
                <div className="sig-space">
                  {sig.type === 'Image' && sig.imageUrl ? (
                    <img src={sig.imageUrl} alt={sig.label} className="sig-image" />
                  ) : (
                    <div className="sig-line-gap"></div>
                  )}
                </div>
                <div className="signature-line">{sig.label}</div>
              </div>
            ));
          })()}
        </div> {/* closes signatures-container */}
      </div> {/* closes footer-section */}
    </div> /* closes marksheet-container */
  );
};

export default ComplexMarkSheet;
