import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Dashboard from './components/Dashboard'
import Login from './components/Login'
import PatientCase from './components/PatientCase'
import PatientChat from './components/PatientChat'
import Register from './components/Register'
import About from './pages/About'
import AdminDashboard from './pages/AdminDashboard'
import Contact from './pages/Contact'
import Home from './pages/Home'
import LoginSelect from './pages/LoginSelect'
import RegisterSelect from './pages/RegisterSelect'
import Services from './pages/Services'
import StaffLogin from './pages/StaffLogin'

function ProtectedPatient({ children }) {
  return localStorage.getItem('token') ? children : <Navigate to="/login/patient" replace />
}

function ProtectedStaff({ children, requiredRole }) {
  const token = localStorage.getItem('staffToken')
  const role  = localStorage.getItem('staffRole')
  if (!token) return <Navigate to="/login" replace />
  if (requiredRole && role !== requiredRole && !(requiredRole === 'receptionist' && role === 'admin')) {
    return <Navigate to="/login/admin" replace />
  }
  return children
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public pages */}
        <Route path="/"         element={<Home />} />
        <Route path="/about"    element={<About />} />
        <Route path="/services" element={<Services />} />
        <Route path="/contact"  element={<Contact />} />

        {/* Auth — role selection */}
        <Route path="/login"    element={<LoginSelect />} />
        <Route path="/register" element={<RegisterSelect />} />

        {/* Auth — patient */}
        <Route path="/login/patient"    element={<Login />} />
        <Route path="/register/patient" element={<Register />} />

        {/* Auth — staff */}
        <Route path="/login/receptionist" element={<StaffLogin defaultRole="receptionist" />} />
        <Route path="/login/admin"        element={<StaffLogin defaultRole="admin" />} />

        {/* Protected — patient */}
        <Route path="/chat" element={<ProtectedPatient><PatientChat /></ProtectedPatient>} />

        {/* Protected — receptionist (admin can also access) */}
        <Route path="/dashboard"
          element={<ProtectedStaff requiredRole="receptionist"><Dashboard /></ProtectedStaff>} />
        <Route path="/dashboard/case/:sessionId"
          element={<ProtectedStaff requiredRole="receptionist"><PatientCase /></ProtectedStaff>} />

        {/* Protected — admin only */}
        <Route path="/admin"
          element={<ProtectedStaff requiredRole="admin"><AdminDashboard /></ProtectedStaff>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
