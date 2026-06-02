import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Dashboard from './components/Dashboard'
import Landing from './components/Landing'
import Login from './components/Login'
import PatientChat from './components/PatientChat'
import PatientCase from './components/PatientCase'
import Register from './components/Register'

function ProtectedRoute({ children }) {
  const token = localStorage.getItem('token')
  return token ? children : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"           element={<Landing />} />
        <Route path="/login"      element={<Login />} />
        <Route path="/register"   element={<Register />} />
        <Route path="/chat"       element={<ProtectedRoute><PatientChat /></ProtectedRoute>} />
        <Route path="/dashboard"  element={<Dashboard />} />
        <Route path="/dashboard/case/:sessionId" element={<PatientCase />} />
        <Route path="*"           element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
