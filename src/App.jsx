import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Dashboard from "./pages/Dashboard";
import Events from "./pages/Events";
import Placements from "./pages/Placements";
import Applications from "./pages/Applications";
import PlacementPrep from "./pages/PlacementPrep";
import Passes from "./pages/Passes";
import Profile from "./pages/Profile";
import Help from "./pages/Help";
import Notifications from "./pages/Notifications";

import Login from "./pages/Login";
import Signup from "./pages/Signup";

import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import AdminAnnouncements from "./pages/AdminAnnouncements";
import AdminEvents from "./pages/AdminEvents";
import AdminPlacements from "./pages/AdminPlacements";
import AdminStudents from "./pages/AdminStudents";
import AdminApplications from "./pages/AdminApplications";

import ProtectedRoute from "./components/ProtectedRoute";
import AdminProtectedRoute from "./components/AdminProtectedRoute";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Authentication */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/admin-login" element={<AdminLogin />} />

        {/* Student Portal */}
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/events" element={<Events />} />
          <Route path="/placements" element={<Placements />} />
          <Route path="/applications" element={<Applications />} />
          <Route path="/placement-prep" element={<PlacementPrep />} />
          <Route path="/passes" element={<Passes />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/help" element={<Help />} />
          <Route path="/notifications" element={<Notifications />} />
        </Route>

        {/* Admin Portal */}
        <Route element={<AdminProtectedRoute />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/events" element={<AdminEvents />} />
          <Route path="/admin/placements" element={<AdminPlacements />} />
          <Route path="/admin/applications" element={<AdminApplications />} />
          <Route path="/admin/students" element={<AdminStudents />} />
          <Route path="/admin/announcements" element={<AdminAnnouncements />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;


