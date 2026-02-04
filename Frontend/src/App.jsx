import Header from "./components/SuperAdmin/Header/Header";
import Sidebar from "./components/SuperAdmin/Header/Sidebar/Sidebar";
import Home from "./components/SuperAdmin/Home/Home";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { routeConfig } from "./routes";
import LoginPage from "./components/LoginPage/LoginPage";
import SchoolHome from "./Pages/School/Dashboard/SchoolHome";
import SuperAdminLayout from "./components/SuperAdmin/SuperAdminLayout/SuperAdminLayout";
import SchoolLayout from "./components/school/SchoolLayout/SchoolLayout";
import SalesLayout from "./components/Sales/SalesLayout/SalesLayout";
import StudentLayout from "./components/Student/StudentLayout";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// ✅ Import Auth Components
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <>
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        closeOnClick
        pauseOnHover
        draggable
        theme="colored"
      />
      <BrowserRouter>
        {/* ✅ Wrap entire app with AuthProvider for global auth state */}
        <AuthProvider>
          <Routes>
            {/* Public route - Login page */}
            <Route path="/" element={<LoginPage />} />
            <Route path="/login" element={<LoginPage />} />

            {/* ✅ Protected SuperAdmin routes */}
            <Route
              element={
                <ProtectedRoute allowedRoles={['SUPERADMIN']}>
                  <SuperAdminLayout />
                </ProtectedRoute>
              }
            >
              {routeConfig.superAdmin.map((route) => (
                <Route
                  key={route.path}
                  path={route.path}
                  element={<route.component />}
                />
              ))}
            </Route>

            {/* ✅ Protected School routes - Allow SCHOOL, MASTER, Class Teacher, and Subject Teacher */}
            <Route
              element={
                <ProtectedRoute allowedRoles={['SCHOOL', 'MASTER', 'Class Teacher', 'Subject Teacher']}>
                  <SchoolLayout />
                </ProtectedRoute>
              }
            >
              {routeConfig.school.map((route) => (
                <Route
                  key={route.path}
                  path={route.path}
                  element={<route.component />}
                />
              ))}
            </Route>

            {/* ✅ Protected Sales routes */}
            <Route
              element={
                <ProtectedRoute allowedRoles={['SALES']}>
                  <SalesLayout />
                </ProtectedRoute>
              }
            >
              {routeConfig.sale.map((route) => (
                <Route
                  key={route.path}
                  path={route.path}
                  element={<route.component />}
                />
              ))}
            </Route>

            {/* ✅ Protected Student routes */}
            <Route
              element={
                <ProtectedRoute allowedRoles={['STUDENT']}>
                  <StudentLayout />
                </ProtectedRoute>
              }
            >
              {routeConfig.student.map((route) => (
                <Route
                  key={route.path}
                  path={route.path}
                  element={<route.component />}
                />
              ))}
            </Route>
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </>
  );
}

export default App;
