import { Route, Routes } from "react-router-dom";

import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import HowItWorks from "./components/HowItWorks";
import AvailableDoctors from "./components/AvailableDoctors";
import TrackToken from "./components/TrackToken";
import Login from "./pages/Login";
import Register from "./pages/Register";
import BookAppointment from "./pages/BookAppointment";
import PatientDashboard from "./pages/PatientDashboard";
import ReceptionistDashboard from "./pages/ReceptionistDashboard";
import DoctorDashboard from "./pages/DoctorDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import AdminUsers from "./pages/AdminUsers";
import AdminDoctors from "./pages/AdminDoctors";
import BookingConfirmation from "./pages/BookingConfirmation";
import ProtectedRoute from "./components/ProtectedRoute";

function HomePage() {
  return (
    <div className="app-shell">
      <Navbar />

      <main>
        <Hero />
        <HowItWorks />
        <AvailableDoctors />
        <TrackToken />
      </main>

      <footer className="site-footer">
        <p>MediQueue — Hospital Queue and Waiting Time Management</p>
      </footer>
    </div>
  );
}

function App() {
  return (
    <Routes>

      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      {/* <Route path="/book-appointment" element={<BookAppointment />} />
      <Route path="/patient/dashboard" element={<PatientDashboard />} />
      <Route path="/receptionist/dashboard" element={<ReceptionistDashboard />} />
      <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
      <Route path="/admin/dashboard" element={<AdminDashboard />} />
      <Route path="/admin/users" element={<AdminUsers />} />
      <Route path="/admin/doctors" element={<AdminDoctors />} />
      <Route path="/booking-confirmation" element={<BookingConfirmation />} /> */}
      {/* Patient pages */}
<Route
path="/book-appointment"
  element={
    <ProtectedRoute allowedRoles={["patient"]}>
      <BookAppointment />
    </ProtectedRoute>
  }
/>

<Route
  path="/patient/dashboard"
  element={
    <ProtectedRoute allowedRoles={["patient"]}>
      <PatientDashboard />
    </ProtectedRoute>
  }
/>

<Route
  path="/booking-confirmation"
  element={
    <ProtectedRoute allowedRoles={["patient"]}>
      <BookingConfirmation />
    </ProtectedRoute>
  }
/>

{/* Staff dashboards */}
<Route
  path="/receptionist/dashboard"
  element={
    <ProtectedRoute allowedRoles={["receptionist"]}>
      <ReceptionistDashboard />
    </ProtectedRoute>
  }
/>

<Route
  path="/doctor/dashboard"
  element={
    <ProtectedRoute allowedRoles={["doctor"]}>
      <DoctorDashboard />
    </ProtectedRoute>
  }
/>

{/* Admin pages */}
<Route
  path="/admin/dashboard"
  element={
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminDashboard />
    </ProtectedRoute>
  }
/>

<Route
  path="/admin/users"
  element={
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminUsers />
    </ProtectedRoute>
  }
/>

<Route
  path="/admin/doctors"
  element={
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminDoctors />
    </ProtectedRoute>
  }
/>

    </Routes>
  );
}

export default App;