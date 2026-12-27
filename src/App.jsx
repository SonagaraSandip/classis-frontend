import React, { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import PageLoader from "./pages/PageLoader";
import ProtectedRoute from "./pages/ProtectedRoute";
import OrgShell from "./pages/OrgShell";

// ⚡ Lazy-loaded page components for ultra-fast initial bundle load
const Login = lazy(() => import("./pages/Login"));
const OrgSelect = lazy(() => import("./pages/OrgSelect"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const AddStudent = lazy(() => import("./pages/AddStudent"));
const StudentList = lazy(() => import("./pages/StudentsList"));
const StudentProfile = lazy(() => import("./pages/StudentProfile"));
const RollNumbers = lazy(() => import("./pages/RollNumbers"));
const NotFound = lazy(() => import("./pages/NotFound"));

const renderOrgRoutes = (orgType) => (
  <Route
    path={`/${orgType}`}
    element={
      <ProtectedRoute>
        <OrgShell orgType={orgType} />
      </ProtectedRoute>
    }
  >
    <Route index element={<Dashboard />} />
    <Route path="add-student" element={<AddStudent />} />
    <Route path="students" element={<StudentList />} />
    <Route path="students/:id" element={<StudentProfile />} />
    {orgType === "school" && (
      <Route path="roll-numbers" element={<RollNumbers />} />
    )}
    <Route path="*" element={<NotFound />} />
  </Route>
);

function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" reverseOrder={false} />

      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Public */}
          <Route path="/" element={<Login />} />

          {/* Section Selector (after login) */}
          <Route
            path="/select"
            element={
              <ProtectedRoute>
                <OrgSelect />
              </ProtectedRoute>
            }
          />

          {/* Separate Tuition & School Routes */}
          {renderOrgRoutes("tuition")}
          {renderOrgRoutes("school")}

          {/* Legacy routes redirect to section selector */}
          <Route path="/dashboard" element={<Navigate to="/select" replace />} />
          <Route path="/add-student" element={<Navigate to="/select" replace />} />
          <Route path="/students" element={<Navigate to="/select" replace />} />
          <Route path="/students/:id" element={<Navigate to="/select" replace />} />

          {/* 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
