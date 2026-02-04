import React, { useState, useMemo, useEffect } from "react";
import "./TeacherTimeTable.css";

export default function TeacherTimeTable() {
  const [teachers, setTeachers] = useState([]);
  const [loadingTeachers, setLoadingTeachers] = useState(true);

  const [selectedTeacher, setSelectedTeacher] = useState("");
  const [selectedDays, setSelectedDays] = useState([]);
  const [searchClicked, setSearchClicked] = useState(false);
  const [searchText, setSearchText] = useState("");

  // Settings & data from localStorage
  const settings =
    JSON.parse(localStorage.getItem("timetable-settings")) || {};
  const classData =
    JSON.parse(localStorage.getItem("class-timetable-data")) || {};

  const periods = settings.periods || [];
  const tableData = classData.tableData || {};

  const days = [
    { key: "Monday", label: "MON" },
    { key: "Tuesday", label: "TUE" },
    { key: "Wednesday", label: "WED" },
    { key: "Thursday", label: "THU" },
    { key: "Friday", label: "FRI" },
    { key: "Saturday", label: "SAT" },
  ];

  // Fetch teachers
  useEffect(() => {
    const fetchTeachers = async () => {
      try {
        setLoadingTeachers(true);
        const schoolId = localStorage.getItem("schoolId");
        if (!schoolId) return;

        const response = await fetch(
          `http://localhost:5000/api/staff/teachers?schoolId=${schoolId}`
        );

        const result = await response.json();
        if (result.success) {
          const sorted = result.data.sort((a, b) =>
            (a.employeeName || "").localeCompare(b.employeeName || "")
          );
          setTeachers(sorted);
        }
      } catch (err) {
        alert("Failed to load teachers");
      } finally {
        setLoadingTeachers(false);
      }
    };

    fetchTeachers();
  }, []);

  const handleDayChange = (day) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const teacherRows = useMemo(() => {
    if (!searchClicked || !selectedDays.length) return [];

    return periods.map((p) => {
      const row = {
        period: `${p.label} (${p.summer || "?"})`,
      };

      selectedDays.forEach((day) => {
        const cell = tableData?.[day]?.[p.id];
        row[day.toLowerCase()] =
          cell?.teacher === selectedTeacher
            ? `${cell.subject || "-"} – ${classData.class || ""}${classData.section || ""}`
            : "-";
      });

      return row;
    });
  }, [searchClicked, selectedDays, periods, tableData, selectedTeacher, classData]);

  const filteredRows = useMemo(() => {
    if (!searchText) return teacherRows;
    return teacherRows.filter((row) =>
      row.period.toLowerCase().includes(searchText.toLowerCase())
    );
  }, [searchText, teacherRows]);

  const handleSearch = () => {
    if (!selectedTeacher) return alert("Please select staff");
    if (!selectedDays.length) return alert("Please select days");
    if (!periods.length) return alert("Please configure timetable settings");
    setSearchClicked(true);
  };

  return (
    <div className="tt-container29">
      {/* Criteria Card */}
      <div className="criteria-card29">
        <div className="criteria-header29">Select Criteria</div>

        <div className="criteria-grid29">
          <div className="input-group29">
            <label>Staff *</label>
            <select
              value={selectedTeacher}
              onChange={(e) => setSelectedTeacher(e.target.value)}
              disabled={loadingTeachers}
            >
              <option value="">
                {loadingTeachers ? "Loading..." : "Select Staff"}
              </option>
              {teachers.map((t) => (
                <option key={t._id} value={t.employeeName}>
                  {t.employeeName}
                </option>
              ))}
            </select>
          </div>

          <div className="input-group29" style={{ gridColumn: "span 2" }}>
            <label>Days *</label>
            <div className="days-box29">
              {days.map((d) => (
                <label key={d.key}>
                  <input
                    type="checkbox"
                    checked={selectedDays.includes(d.key)}
                    onChange={() => handleDayChange(d.key)}
                  />
                  {d.label}
                </label>
              ))}
            </div>
          </div>

          <div className="input-group29">
            <label style={{ visibility: "hidden" }}>Search</label>
            <button className="search-btn29" onClick={handleSearch}>
              Search
            </button>
          </div>
        </div>
      </div>

      {/* Result */}
      {searchClicked && (
        <div className="list-card29">
          <div className="criteria-header29">
            Teacher Timetable – <span>{selectedTeacher}</span>
          </div>

          <div className="top-actions29">
            <div className="search-filter29">
              <span>Search:</span>
              <input
                type="text"
                placeholder="Search period..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
            </div>
          </div>

          <div className="table-area29">
            <table className="timetable-table29">
              <thead>
                <tr>
                  <th>PERIOD / TIME</th>
                  {selectedDays.map((d) => (
                    <th key={d}>{d.toUpperCase()}</th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {filteredRows.map((row, i) => (
                  <tr key={i}>
                    <td>{row.period}</td>
                    {selectedDays.map((d) => (
                      <td key={d}>{row[d.toLowerCase()]}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}