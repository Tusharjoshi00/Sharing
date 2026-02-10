// index.js
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

const connectDB = require("./config/db");

const app = express();

// ================== Middleware ==================
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ================== Uploads Folder ==================
if (!fs.existsSync("uploads")) {
  fs.mkdirSync("uploads");
}

// 🔥 Absolute static path for uploads
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ================== Test Route ==================
app.get("/", (req, res) => {
  res.json({ message: "Express server running on Windows!" });
});

// ================== Auth Routes ==================
app.use("/api/auth", require("./routes/authRoutes"));

// ================== Student & Academic Routes ==================
app.use("/api/students", require("./routes/studentdetailRoutes"));
app.use("/api/students/promotion", require("./routes/promotionRoutes"));
app.use("/api/classes", require("./routes/classRoutes"));
app.use("/api/subjects", require("./routes/subjectRoutes"));
app.use("/api/attendance", require("./routes/attendanceRoutes"));
app.use("/api/performance", require("./routes/performanceRoutes"));
app.use("/api/homework", require("./routes/homeworkRoutes"));
app.use("/api/sms", require("./routes/smsRoutes"));

// ================== School & Admin Routes ==================
app.use("/api/schools", require("./routes/schoolRoutes"));
app.use("/api/schoolinfo", require("./routes/schoolinfoRoutes"));
app.use("/api/school", require("./routes/bankDetailRoutes"));
app.use("/api/permissions", require("./routes/permissionRoutes"));
app.use("/api/digital", require("./routes/digitalRoutes"));
app.use("/api/registration", require("./routes/registrationRoutes"));
app.use("/api/admission", require("./routes/admissionRoutes"));

// ================== Staff Routes ==================
app.use("/api/staff", require("./routes/staffRoutes"));
app.use("/api/staff-attendance", require("./routes/staffAttendanceRoutes"));
app.use("/api/staff-leaves", require("./routes/staffLeaveRoutes"));
app.use("/api/class-teacher", require("./routes/classTeacherRoutes"));

// ================== Leave Routes ==================
app.use("/api/leaves", require("./routes/leaveRoutes"));

// ================== Sales & Visitors ==================
app.use("/api/sales-executive", require("./routes/salesExecutive"));
app.use("/api/sales-executives", require("./routes/salesExecutiveRoutes"));
app.use("/api/visitors", require("./routes/visitorRoutes"));

// ================== Complaints ==================
app.use("/api/complaints", require("./routes/complaintRoutes"));

// ================== Super Admin ==================
app.use("/api/super-admin", require("./routes/superAdminRoutes"));

// ================== Teacher Master (allocation)  ==================
app.use('/api/allocations', require('./routes/allocationRoutes'));

// ================== Fees & Concession ==================
app.use("/api/concessions", require("./routes/concessionRoutes"));
app.use("/api/concession", require("./routes/concession.routes"));
app.use("/api/fees", require("./routes/fee.routes"));
app.use("/api/class-fee-allocation", require("./routes/classFeeAllocation.routes"));
app.use("/api/lock-fees", require("./routes/lockFeesModification.routes"));
app.use("/api/late-fee", require("./routes/lateFee.routes"));
app.use("/api/dashboard", require("./routes/dashboardRoutes"));

// ================== Timetable ==================
app.use("/api/timetable-settings", require("./routes/timetableSettings.routes"));
app.use("/api/class-timetable", require("./routes/classTimetable.routes"));
app.use("/api/teacher-timetable", require("./routes/teacherTimetable.routes"));

// ================== Exam Management ==================
app.use("/api/exams", require("./routes/examRoutes"));
app.use("/api/semesters", require("./routes/semesterRoutes"));  // ← Added for Add Semester feature
app.use("/api/exam-settings", require("./routes/examSettingRoutes"));

// ================== Startup Function ==================
const startServer = async () => {
  try {
    // 1. Connect to Database
    await connectDB();

    // 2. Index Fix (Legacy Cleanup)
    try {
      const db = mongoose.connection.db;
      const collections = await db.listCollections({ name: "classes" }).toArray();
      if (collections.length > 0) {
        const collection = db.collection("classes");
        const indexes = await collection.indexes();
        const hasLegacyIndex = indexes.some((idx) => idx.name === "baseName_1");
        if (hasLegacyIndex) {
          console.log('🗑️ Dropping legacy index "baseName_1" from classes collection...');
          await collection.dropIndex("baseName_1");
          console.log("✅ Legacy index dropped successfully.");
        }
      }
    } catch (err) {
      console.error("⚠️ Note: Legacy index cleanup skipped:", err.message);
    }

    // 3. Start Server
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`🚀 Server running at http://localhost:${PORT}`);
    });

  } catch (err) {
    console.error("💥 Failed to start server:", err.message);
    process.exit(1);
  }
};

startServer();

// ================== Error Handler (Globally) ==================
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Something went wrong!" });
});