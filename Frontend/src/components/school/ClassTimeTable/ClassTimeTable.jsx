import React, { useState, useEffect } from "react";
import "./ClassTimeTable.css";

const ALL_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default function ClassTimeTable() {
  const [selectedClassId, setSelectedClassId] = useState("");

  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSection, setSelectedSection] = useState("");
  const [selectedDays, setSelectedDays] = useState([]);
  const [daysDropdownOpen, setDaysDropdownOpen] = useState(false);
  const [showTable, setShowTable] = useState(false);
  const [showTeacher, setShowTeacher] = useState(true);

  const [periods, setPeriods] = useState([]);
  const [tableData, setTableData] = useState({});

  // Teachers per cell (day + period) → fetched based on allocation
  const [teachersMap, setTeachersMap] = useState({});

  // API DATA
  const [classes, setClasses] = useState([]);
  const [sections, setSections] = useState([]);
  const [subjects, setSubjects] = useState([]);

  const API_BASE_URL = "http://localhost:5000";
  const SCHOOL_ID = localStorage.getItem("schoolId");

  // ================= LOAD SETTINGS FROM API =================
  useEffect(() => {
    const fetchTimetableSettings = async () => {
      try {
        const res = await fetch(
          `${API_BASE_URL}/api/timetable-settings/get?schoolId=${SCHOOL_ID}`
        );
        const data = await res.json();

        if (data.success && data.data?.periods?.length) {
          setPeriods(data.data.periods);
        }
      } catch (err) {
        console.error("Failed to fetch timetable settings", err);
      }
    };

    fetchTimetableSettings();
  }, [SCHOOL_ID]);

  // ================= FETCH CLASSES =================
  useEffect(() => {
    const fetchClasses = async () => {
      const res = await fetch(
        `${API_BASE_URL}/api/classes?schoolId=${SCHOOL_ID}`
      );
      const data = await res.json();
      setClasses(Array.isArray(data) ? data : []);
    };
    fetchClasses();
  }, [SCHOOL_ID]);

  // ================= FETCH SUBJECTS =================
  useEffect(() => {
    const fetchSubjects = async () => {
      const res = await fetch(
        `${API_BASE_URL}/api/subjects?schoolId=${SCHOOL_ID}`
      );
      const data = await res.json();
      setSubjects(Array.isArray(data) ? data : []);
    };
    fetchSubjects();
  }, [SCHOOL_ID]);

  // ================= FETCH TEACHERS BY ALLOCATION (Class + Section + Subject) =================
  // ================= FETCH TEACHERS BY ALLOCATION (Fixed Section Handling) =================
const fetchTeachersForCell = async (day, pid, subject) => {
  if (!subject || !selectedClass || !SCHOOL_ID) {
    setTeachersMap((prev) => ({
      ...prev,
      [day]: { ...prev[day], [pid]: [] },
    }));
    return;
  }

  try {
    const params = new URLSearchParams({
      className: selectedClass,
      subject,
      schoolId: SCHOOL_ID,
    });

    // 🔥 ONLY add section if it's NOT empty
    if (selectedSection && selectedSection.trim() !== "") {
      params.append("section", selectedSection.trim());
    }

    const res = await fetch(
      `${API_BASE_URL}/api/allocations/teachers?${params.toString()}`
    );
    const data = await res.json();
     console.log("Fetched allocated teachers:", data);
    setTeachersMap((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        [pid]: data.success && Array.isArray(data.data) ? data.data : [],
      },
    }));
  } catch (err) {
    console.error("Failed to fetch allocated teachers", err);
    setTeachersMap((prev) => ({
      ...prev,
      [day]: { ...prev[day], [pid]: [] },
    }));
  }
};

  // ================= SUBJECT CHANGE → Fetch Allocated Teachers =================
  const handleSubjectChange = async (day, pid, subject) => {
    setTableData((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        [pid]: {
          subject,
          teacher: prev[day]?.[pid]?.teacher || "", // Preserve selected teacher if valid
        },
      },
    }));

    await fetchTeachersForCell(day, pid, subject);
  };

  // ================= TEACHER CHANGE =================
  const handleTeacherChange = (day, pid, teacherName) => {
    setTableData((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        [pid]: {
          ...prev[day]?.[pid],
          teacher: teacherName,
        },
      },
    }));
  };

  // ================= DAYS TOGGLE =================
  const toggleDay = (day) => {
    if (day === "All Days") {
      setSelectedDays(
        selectedDays.length === ALL_DAYS.length ? [] : [...ALL_DAYS]
      );
      return;
    }

    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  // ================= SEARCH =================
  const handleSearch = () => {
    if (!selectedClass || !selectedSection || selectedDays.length === 0) {
      alert("Please fill all fields");
      return;
    }

    if (periods.length === 0) {
      alert("Please configure timetable settings first");
      return;
    }

    setShowTable(true);
  };

  // ================= SAVE =================
  const handleSave = async () => {
    const payload = {
      schoolId: SCHOOL_ID,
      classId: selectedClassId,
      section: selectedSection.toUpperCase(),
      days: selectedDays,
      tableData,
    };

    try {
      await fetch(`${API_BASE_URL}/api/class-timetable/save`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      localStorage.setItem(
        "class-timetable-data",
        JSON.stringify({
          class: selectedClass,
          section: selectedSection,
          days: selectedDays,
          tableData,
        })
      );

      alert("Timetable Saved Successfully!");
    } catch (err) {
      console.error("Failed to save class timetable", err);
      alert("Failed to save timetable");
    }
  };

  const handlePrint = () => window.print();

  return (
    <div className="ct-container28">
      <h1 className="main-title28 no-print28">Class Time Table</h1>

      <div className="criteria-card28 no-print28">
        <h3 className="criteria-title28">Select Criteria</h3>

        <div className="criteria-row28 full-width28">
          <div className="criteria-item28 full-block28">
            <label>Class *</label>
            <select
              value={selectedClass}
              onChange={(e) => {
                const value = e.target.value;
                setSelectedClass(value);

                const found = classes.find(c => c.baseName === value);
                setSections(found?.sections || []);
                setSelectedSection("");
                setSelectedClassId(found?._id || "");
              }}
            >
              <option value="">Select Class</option>
              {classes.map((c) => (
                <option key={c._id} value={c.baseName}>
                  {c.baseName}
                </option>
              ))}
            </select>
          </div>

          <div className="criteria-item28 full-block28">
            <label>Section *</label>
            <select
              value={selectedSection}
              onChange={(e) => setSelectedSection(e.target.value)}
            >
              <option value="">Select Section</option>
              {sections.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div className="criteria-item28 full-block28 days-dropdown-wrap28">
            <label>Select Days *</label>
            <div
              className="dropdown-btn28"
              onClick={() => setDaysDropdownOpen(!daysDropdownOpen)}
            >
              {selectedDays.length === 0
                ? "Select Days"
                : selectedDays.length === ALL_DAYS.length
                ? "All Days"
                : `${selectedDays.length} Day(s) Selected`}
              {/* <span className="arrow28">▼</span> */}
            </div>

            {daysDropdownOpen && (
              <div className="days-dropdown28">
                <label className="dropdown-item28">
                  <input
                    type="checkbox"
                    checked={selectedDays.length === ALL_DAYS.length}
                    onChange={() => toggleDay("All Days")}
                  /> All Days
                </label>

                {ALL_DAYS.map((d) => (
                  <label key={d} className="dropdown-item28">
                    <input
                      type="checkbox"
                      checked={selectedDays.includes(d)}
                      onChange={() => toggleDay(d)}
                    /> {d}
                  </label>
                ))}
              </div>
            )}
          </div>

          <button className="search-btn28 small-search28" onClick={handleSearch}>
            Search
          </button>
        </div>
      </div>

      {showTable && (
        <div className="table-card28">
          <div className="table-header28 no-print28">
            <h3>
              Class Timetable – {selectedClass} {selectedSection}
            </h3>
            <div className="header-btns28">
              <button onClick={() => setShowTeacher(!showTeacher)}>
                {showTeacher ? "Hide Teacher" : "Show Teacher"}
              </button>
              <button onClick={handlePrint}>Print</button>
            </div>
          </div>

          <div className="table-scroll28">
  <table className="timetable-table28">
    {/* ================= TABLE HEADER – DAYS ================= */}
    <thead>
      <tr>
        <th className="period-header28">Period / Time</th>
        {selectedDays.map((day) => (
          <th key={day} className="day-header28">
            {day.toUpperCase()}
          </th>
        ))}
      </tr>
    </thead>

    {/* ================= TABLE BODY – PERIODS ================= */}
    <tbody>
      {periods.map((p) => (
        <tr key={p.id}>
          <td className="period-col28">
            <b>{p.label}</b>
            <div className="time-text28">{p.summer}</div>
          </td>

          {selectedDays.map((day) => {
  const isTeaching = p.label.startsWith("Period");
  const cell = tableData[day]?.[p.id] || {};

  return (
    <td key={day}>
      {isTeaching ? (
        <>
          {/* Screen View: Dropdowns */}
          <div className="screen-view28">
            <select
              className="select-subject28 no-print28"
              value={cell.subject || ""}
              onChange={(e) =>
                handleSubjectChange(day, p.id, e.target.value)
              }
            >
              <option value="">Select Subject</option>
              {subjects
                .filter((sub) => sub.classes?.includes(selectedClass))
                .map((s) => (
                  <option key={s._id} value={s.name}>
                    {s.name}
                  </option>
                ))}
            </select>

            {showTeacher && (
              <select
                className="select-teacher28 no-print28"
                value={cell.teacher || ""}
                onChange={(e) =>
                  handleTeacherChange(day, p.id, e.target.value)
                }
              >
                <option value="">Select Teacher</option>
                {teachersMap[day]?.[p.id]?.map((t) => (
                  <option key={t.teacher || t._id} value={t.teacherName}>
                    {t.teacherName}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Print View: Plain Text (Subject – Teacher) */}
          <div className="print-view28">
            {cell.subject || "-"}
            {cell.teacher ? <br /> : ""}
            {cell.teacher && <span className="teacher-name28">{cell.teacher}</span>}
          </div>
        </>
      ) : (
        /* Non-teaching periods like Assembly, Lunch */
        <b>{p.label}</b>
      )}
    </td>
  );
})}
        </tr>
      ))}
    </tbody>
  </table>
</div>

          <button className="save-btn28 no-print28" onClick={handleSave}>
            Save Timetable
          </button>
        </div>
      )}
    </div>
  );
}