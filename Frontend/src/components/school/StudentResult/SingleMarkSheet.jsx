import React, { useState, useEffect } from "react";
import { api } from "../../../services/api";
import ComplexMarkSheet from "./ComplexMarkSheet";

const SingleMarkSheet = ({ studentId, schoolId, printConfig }) => {
  const [student, setStudent] = useState(null);
  const [performance, setPerformance] = useState([]);
  const [examSetting, setExamSetting] = useState(null);
  const [schoolInfo, setSchoolInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // 1. Fetch Student Details
        const studentRes = await api.get(`/api/students/${studentId}`);
        const studentData = studentRes.data?.data || studentRes.data;
        setStudent(studentData);

        if (studentData) {
          const className = studentData.basic?.class;

          // 2. Fetch Exam Settings for this class
          const settingsRes = await api.get(`/api/exam-settings?className=${encodeURIComponent(className)}&schoolId=${schoolId}`);
          const settingData = settingsRes.data?.data || settingsRes.data;
          setExamSetting(settingData);

          // 3. Fetch Performance Records
          const performanceRes = await api.get(`/api/exams/exam-marks/${studentId}?schoolId=${schoolId}`);
          let fetchedMarks = performanceRes.data?.marks || [];

          // Filter based on printConfig
          if (printConfig) {
            if (printConfig.terms?.length > 0) {
              fetchedMarks = fetchedMarks.filter(m => printConfig.terms.includes(m.term));
            }
            if (printConfig.exams?.length > 0) {
              fetchedMarks = fetchedMarks.filter(m => printConfig.exams.includes(m.examName));
            }
            if (printConfig.areas?.length > 0) {
              fetchedMarks = fetchedMarks.filter(m => printConfig.areas.includes(m.subjectArea));
            }
          }

          setPerformance(fetchedMarks);

          // 4. Fetch School Info
          if (settingData?.headerDetails?.applySchoolHeader !== 'No') {
            try {
              const schoolRes = await api.get(`/api/schoolinfo?schoolId=${schoolId}`);
              setSchoolInfo(schoolRes.data?.data || schoolRes.data);
            } catch (err) {
              console.warn("School info not found:", err);
            }
          }
        }
      } catch (error) {
        console.error("Error fetching marksheet data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [studentId, schoolId, printConfig]);

  if (loading) return <div className="loading-sheet">Loading...</div>;
  if (!student) return <div className="error-sheet">Student not found</div>;

  const isComplexFormat = examSetting?.marksheetDesign?.marksheetFormat === "Complex";

  if (isComplexFormat) {
    return <ComplexMarkSheet
      student={student}
      performance={performance}
      examSetting={examSetting}
      schoolInfo={schoolInfo}
    />;
  }

  // ============== STANDARD FORMAT ==============
  const { basic = {}, parents = {} } = student;
  const design = examSetting?.marksheetDesign || {};

  // Calculate overall result and percentage
  const calculateOverallResult = () => {
    let totalMarks = 0;
    let totalMaxMarks = 0;

    performance.forEach(record => {
      if (record.subjectArea?.toLowerCase() !== 'co-scholastic') {
        totalMarks += Number(record.marks) || 0;
        totalMaxMarks += 100;
      }
    });

    const percentage = totalMaxMarks > 0 ? (totalMarks / totalMaxMarks) * 100 : 0;
    const passingPercentage = examSetting?.marksDetails?.passingPercentage || 33;
    const result = percentage >= passingPercentage ? "PASS" : "FAIL";

    return { percentage: percentage.toFixed(2), result };
  };

  const { percentage: overallPercentage, result: overallResult } = calculateOverallResult();

  const roundOffMarks = (marks) => {
    if (examSetting?.marksDetails?.roundOffMarks === "Yes") {
      return Math.round(Number(marks));
    }
    return marks;
  };

  const groupedPerformance = performance.reduce((acc, curr) => {
    const area = curr.subjectArea || 'Other';
    if (!acc[area]) acc[area] = [];
    acc[area].push(curr);
    return acc;
  }, {});

  return (
    <div className="marksheet-container printable-sheet">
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
        <div className="academic-session">Academic Session: {schoolInfo?.academicSession || "2023-24"}</div>
      </div>

      {/* Student Info with Photo */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '20px', marginBottom: '20px' }}>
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
          <div className="student-info-grid" style={{
            fontSize: (design.studentProfile?.fontSize || 13) + "px",
            fontWeight: design.studentProfile?.fontWeight?.toLowerCase() || "bold"
          }}>
            <div className="info-item">
              <span className="info-label">Student Name:</span>
              <span>{basic.name || `${basic.firstName || ''} ${basic.lastName || ''}`.trim() || 'N/A'}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Admission No:</span>
              <span>{basic.admissionNo}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Father's Name:</span>
              <span>{parents.father?.name || 'N/A'}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Roll No:</span>
              <span>{basic.rollNo || "N/A"}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Class & Sec:</span>
              <span>{basic.class} - {basic.section}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Date of Birth:</span>
              <span>{basic.dob ? new Date(basic.dob).toLocaleDateString() : "N/A"}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Marks */}
      {Object.entries(groupedPerformance).map(([area, records], idx) => {
        // Group by subject
        const subjectsMap = {};
        const termsSet = new Set();

        records.forEach(r => {
          if (!subjectsMap[r.subject]) subjectsMap[r.subject] = {};
          subjectsMap[r.subject][r.term] = r;
          termsSet.add(r.term);
        });

        const subjectList = Object.keys(subjectsMap);
        const termList = Array.from(termsSet).sort();

        // Conditional layout based on number of terms
        const useVerticalLayout = termList.length > 2;

        if (useVerticalLayout) {
          return (
            <div key={idx} className="area-section vertical-layout">
              <h3 className="area-header">{area}</h3>

              {termList.map(term => (
                <div key={term} className="term-block">
                  <h4 className="term-sub-header">{term}</h4>
                  <table className="marks-table">
                    <thead style={{
                      backgroundColor: design.tableHeader?.bgColor || "#0000ff",
                      color: design.tableHeader?.fontColor || "#ffffff",
                      fontSize: (design.tableHeader?.fontSize || 14) + "px",
                    }}>
                      <tr>
                        <th className="subject-name">Subject</th>
                        <th>Max Marks</th>
                        <th>Marks Obtained</th>
                        <th>Grade</th>
                      </tr>
                    </thead>
                    <tbody>
                      {subjectList.map((subject, sIdx) => {
                        const record = subjectsMap[subject][term];
                        if (!record) return null;
                        return (
                          <tr key={sIdx}>
                            <td className="subject-name">{subject}</td>
                            <td>100</td>
                            <td>{roundOffMarks(record.marks)}</td>
                            <td>{record.grade || "—"}</td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          )
        }

        // Horizontal Layout
        return (
          <div key={idx} className="area-section horizontal-layout">
            <h3 className="area-header">{area}</h3>
            <table className="marks-table">
              <thead style={{
                backgroundColor: design.tableHeader?.bgColor || "#0000ff",
                color: design.tableHeader?.fontColor || "#ffffff",
                fontSize: (design.tableHeader?.fontSize || 14) + "px",
                fontWeight: design.tableHeader?.fontWeight?.toLowerCase() || "bold"
              }}>
                <tr>
                  <th className="subject-name">Subject</th>
                  {termList.map(t => (
                    <React.Fragment key={t}>
                      <th>{t} Max Marks</th>
                      <th>{t} Marks</th>
                      <th>{t} Grade</th>
                    </React.Fragment>
                  ))}
                </tr>
              </thead>
              <tbody>
                {subjectList.map((subject, sIdx) => (
                  <tr key={sIdx}>
                    <td className="subject-name" style={{
                      fontSize: (design.subjectColumn?.fontSize || 12) + "px",
                      fontWeight: design.subjectColumn?.fontWeight?.toLowerCase() || "normal"
                    }}>{subject}</td>

                    {termList.map(t => {
                      const record = subjectsMap[subject][t];
                      return (
                        <React.Fragment key={t}>
                          <td>{record ? (100) : "-"}</td>
                          <td style={{
                            fontSize: (design.marksColumn?.fontSize || 14) + "px",
                            fontWeight: design.marksColumn?.fontWeight?.toLowerCase() || "bold"
                          }}>{record ? roundOffMarks(record.marks) : "-"}</td>
                          <td>{record ? (record.grade || "—") : "-"}</td>
                        </React.Fragment>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      })}

      {performance.length === 0 && <div className="no-marks-msg">No marks found.</div>}

      {/* Result Summary */}
      <div className="result-summary" style={{
        marginTop: '30px',
        padding: '20px',
        border: '2px solid #e2e8f0',
        borderRadius: '12px',
        background: '#f7fafc'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center' }}>
          <div><strong>PERCENTAGE:</strong> {overallPercentage}%</div>
          <div><strong>RESULT:</strong> <span style={{ color: overallResult === "PASS" ? "green" : "red", fontWeight: "bold" }}>{overallResult}</span></div>
        </div>
      </div>

      {/* Grade Scale Display */}
      {examSetting?.marksDetails?.gradeRules && examSetting.marksDetails.gradeRules.length > 0 && (
        examSetting.marksDetails.showScholasticGradeScale === "Yes" ||
        examSetting.marksDetails.showCoScholasticGradeScale === "Yes"
      ) && (
          <div className="grade-scale-section" style={{ marginTop: '30px' }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '10px', color: '#2d3748' }}>Grade Scale</h3>
            <table className="marks-table" style={{ maxWidth: '500px' }}>
              <thead style={{
                backgroundColor: design.tableHeader?.bgColor || "#0000ff",
                color: design.tableHeader?.fontColor || "#ffffff"
              }}>
                <tr>
                  <th>Grade</th>
                  <th>Min Marks</th>
                  <th>Max Marks</th>
                </tr>
              </thead>
              <tbody>
                {examSetting.marksDetails.gradeRules.map((rule, idx) => (
                  <tr key={idx}>
                    <td>{rule.grade}</td>
                    <td>{rule.minMarks}</td>
                    <td>{rule.maxMarks}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      {/* Signatures */}
      {(() => {
        const sigs = examSetting?.signatureDetails || {};
        if (!sigs.teacher && (!sigs.others || sigs.others.length === 0)) {
          return null;
        }

        const signatureList = [];
        if (sigs.teacher) signatureList.push({ ...sigs.teacher, label: sigs.teacher.signName || 'Class Teacher' });
        if (sigs.others) sigs.others.forEach(s => signatureList.push({ ...s, label: s.signName }));

        return (
          <div className="signatures-container" style={{ marginTop: '40px' }}>
            {signatureList.sort((a, b) => a.rank - b.rank).map((sig, idx) => (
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
            ))}
          </div>
        );
      })()}
    </div>
  );
};

export default SingleMarkSheet;
