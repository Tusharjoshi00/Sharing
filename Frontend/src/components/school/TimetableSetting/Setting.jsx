import React, { useState } from "react";
import "./Setting.css";

export default function Settings() {
  // ================= STATES =================
  const [summerStart, setSummerStart] = useState("");
  const [winterStart, setWinterStart] = useState("");
  const [periodCount, setPeriodCount] = useState("");
  const [periodDuration, setPeriodDuration] = useState("");

  const [assemblyDuration, setAssemblyDuration] = useState("");

  const [lunchAfter, setLunchAfter] = useState("");
  const [lunchDuration, setLunchDuration] = useState("");

  const [shortBreakAfter, setShortBreakAfter] = useState("");
  const [shortBreakDuration, setShortBreakDuration] = useState("");

  const [workingDays, setWorkingDays] = useState([]);
  const [effectiveFrom, setEffectiveFrom] = useState("");

  const [periods, setPeriods] = useState([]);
  const [showPeriods, setShowPeriods] = useState(false);

  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  // ================= TIME HELPERS =================
  const toMinutes = (time) => {
    const [h, m] = time.split(":").map(Number);
    return h * 60 + m;
  };

  const toHHMM = (mins) => {
    const h = String(Math.floor(mins / 60)).padStart(2, "0");
    const m = String(mins % 60).padStart(2, "0");
    return `${h}:${m}`;
  };

  // ================= SUBMIT =================
  function handleSubmit(e) {
    e.preventDefault();

    if (
      !summerStart ||
      !winterStart ||
      !periodCount ||
      !periodDuration ||
      workingDays.length === 0
    ) {
      alert("Please fill all required fields");
      return;
    }

    const generated = [];

    let summerCurrent = toMinutes(summerStart);
    let winterCurrent = toMinutes(winterStart);

    // ===== ASSEMBLY =====
    if (assemblyDuration) {
      const aS = summerCurrent;
      const aW = winterCurrent;

      summerCurrent += Number(assemblyDuration);
      winterCurrent += Number(assemblyDuration);

      generated.push({
        id: "assembly",
        label: "Assembly",
        summer: `${toHHMM(aS)} - ${toHHMM(summerCurrent)}`,
        winter: `${toHHMM(aW)} - ${toHHMM(winterCurrent)}`,
      });
    }

    // ===== PERIODS + BREAKS =====
    for (let i = 1; i <= Number(periodCount); i++) {
      const sStart = summerCurrent;
      const wStart = winterCurrent;

      summerCurrent += Number(periodDuration);
      winterCurrent += Number(periodDuration);

      generated.push({
        id: `p${i}`,
        label: `Period ${i}`,
        summer: `${toHHMM(sStart)} - ${toHHMM(summerCurrent)}`,
        winter: `${toHHMM(wStart)} - ${toHHMM(winterCurrent)}`,
      });

      // SHORT BREAK
      if (Number(shortBreakAfter) === i && shortBreakDuration) {
        const sbS = summerCurrent;
        const sbW = winterCurrent;

        summerCurrent += Number(shortBreakDuration);
        winterCurrent += Number(shortBreakDuration);

        generated.push({
          id: `sb${i}`,
          label: "Short Break",
          summer: `${toHHMM(sbS)} - ${toHHMM(summerCurrent)}`,
          winter: `${toHHMM(sbW)} - ${toHHMM(winterCurrent)}`,
        });
      }

      // LUNCH BREAK
      if (Number(lunchAfter) === i && lunchDuration) {
        const lS = summerCurrent;
        const lW = winterCurrent;

        summerCurrent += Number(lunchDuration);
        winterCurrent += Number(lunchDuration);

        generated.push({
          id: `l${i}`,
          label: "Lunch Break",
          summer: `${toHHMM(lS)} - ${toHHMM(summerCurrent)}`,
          winter: `${toHHMM(lW)} - ${toHHMM(winterCurrent)}`,
        });
      }
    }

    setPeriods(generated);
    setShowPeriods(true);
  }

  function toggleDay(day) {
    setWorkingDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  }

  // ================= UPDATE SETTINGS (API ADDED ONLY HERE) =================
  async function handleUpdateSettings() {
    const payload = {
      summerStart,
      winterStart,
      periodCount,
      periodDuration,
      assemblyDuration,
      lunchAfter,
      lunchDuration,
      shortBreakAfter,
      shortBreakDuration,
      workingDays,
      effectiveFrom,
      periods,
      schoolId: localStorage.getItem("schoolId"),
    };

    try {
      await fetch("http://localhost:5000/api/timetable-settings/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      // existing behaviour retained
      localStorage.setItem("timetable-settings", JSON.stringify(payload));

      alert("Timetable settings saved successfully!");
    } catch (error) {
      alert("Failed to save timetable settings");
    }
  }

  return (
    <div className="set-page-container27">
      <div className="set-card27">
        <h3 className="set-section-title27">Time Table Settings</h3>

        <form className="set-form27" onSubmit={handleSubmit}>
          <div className="set-row27">
            <label className="req">Summer Start Time</label>
            <input value={summerStart} onChange={(e) => setSummerStart(e.target.value)} />
          </div>

          <div className="set-row27">
            <label className="req">Winter Start Time</label>
            <input value={winterStart} onChange={(e) => setWinterStart(e.target.value)} />
          </div>

          <div className="set-row27">
            <label className="req">No. of Periods</label>
            <input type="number" value={periodCount} onChange={(e) => setPeriodCount(e.target.value)} />
          </div>

          <div className="set-row27">
            <label className="req">Period Duration (minutes)</label>
            <input type="number" value={periodDuration} onChange={(e) => setPeriodDuration(e.target.value)} />
          </div>

          <div className="set-row27">
            <label>Assembly Duration (minutes)</label>
            <input type="number" value={assemblyDuration} onChange={(e) => setAssemblyDuration(e.target.value)} />
          </div>

          <div className="set-row27">
            <label>Lunch After Period</label>
            <input type="number" value={lunchAfter} onChange={(e) => setLunchAfter(e.target.value)} />
          </div>

          <div className="set-row27">
            <label>Lunch Duration (minutes)</label>
            <input type="number" value={lunchDuration} onChange={(e) => setLunchDuration(e.target.value)} />
          </div>

          <div className="set-row27">
            <label>Short Break After Period</label>
            <input type="number" value={shortBreakAfter} onChange={(e) => setShortBreakAfter(e.target.value)} />
          </div>

          <div className="set-row27">
            <label>Short Break Duration (minutes)</label>
            <input type="number" value={shortBreakDuration} onChange={(e) => setShortBreakDuration(e.target.value)} />
          </div>

          <div className="set-row27">
            <label className="req">Working Days</label>
            <div className="day-box">
              {days.map((d) => (
                <label key={d}>
                  <input
                    type="checkbox"
                    checked={workingDays.includes(d)}
                    onChange={() => toggleDay(d)}
                  />{" "}
                  {d}
                </label>
              ))}
            </div>
          </div>

          <div className="set-row27">
            <label>Effective From</label>
            <input type="date" value={effectiveFrom} onChange={(e) => setEffectiveFrom(e.target.value)} />
          </div>

          <button className="set-add-btn27">Submit & Auto Calculate</button>
        </form>
      </div>

      {showPeriods && (
        <div className="set-card27">
          <table className="set-table27">
            <thead>
              <tr>
                <th>Activity</th>
                <th>Summer Time</th>
                <th>Winter Time</th>
              </tr>
            </thead>
            <tbody>
              {periods.map((p) => (
                <tr key={p.id}>
                  <td>{p.label}</td>
                  <td>{p.summer}</td>
                  <td>{p.winter}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div style={{ textAlign: "right", marginTop: 20 }}>
            <button className="set-add-btn27" onClick={handleUpdateSettings}>
              Update Settings
            </button>
          </div>
        </div>
      )}
    </div>
  );
}