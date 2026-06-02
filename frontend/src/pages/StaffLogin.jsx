import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api'
import Navbar from '../components/Navbar'

export default function StaffLogin({ defaultRole = 'receptionist' }) {
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const isAdmin = defaultRole === 'admin'

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await api.staffLogin(form)
      if (isAdmin && data.role !== 'admin') {
        throw new Error('This account does not have administrator access.')
      }
      if (!isAdmin && data.role === 'admin') {
        // Admins can also log in as receptionist and access dashboard
      }
      localStorage.setItem('staffToken', data.access_token)
      localStorage.setItem('staffRole', data.role)
      localStorage.setItem('staffName', data.staff_name)
      navigate(data.role === 'admin' ? '/admin' : '/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={`min-h-screen bg-gradient-to-br ${isAdmin ? 'from-purple-50 to-violet-100' : 'from-green-50 to-emerald-100'}`}>
      <Navbar />
      <div className="flex items-center justify-center py-16 px-4">
        <div className="bg-white rounded-2xl shadow-md p-8 w-full max-w-md">
          <div className="text-center mb-6">
            <div className="text-4xl mb-2">{isAdmin ? '🛡️' : '👩‍💼'}</div>
            <h1 className="text-2xl font-bold text-gray-900">
              {isAdmin ? 'Administrator Login' : 'Receptionist Login'}
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              {isAdmin ? 'Manage staff and system settings' : 'Access the triage dashboard'}
            </p>
          </div>

          <div className={`border rounded-lg px-4 py-3 mb-5 text-sm ${isAdmin ? 'bg-purple-50 border-purple-200 text-purple-700' : 'bg-blue-50 border-blue-200 text-blue-700'}`}>
            <p className="font-medium mb-1">Default credentials</p>
            {isAdmin ? (
              <>
                <p>Username: <code className="bg-purple-100 px-1 rounded">admin</code></p>
                <p>Password: <code className="bg-purple-100 px-1 rounded">Admin@123</code></p>
              </>
            ) : (
              <>
                <p>Username: <code className="bg-blue-100 px-1 rounded">receptionist</code></p>
                <p>Password: <code className="bg-blue-100 px-1 rounded">Recept@123</code></p>
              </>
            )}
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 mb-4 text-sm">{error}</div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
              <input required className="input-field" placeholder={isAdmin ? 'admin' : 'receptionist'}
                value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input required type="password" className="input-field" placeholder="••••••••"
                value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
            </div>
            <button type="submit" disabled={loading}
              className={`w-full py-3 font-semibold text-white rounded-lg transition-colors disabled:opacity-50 ${isAdmin ? 'bg-purple-600 hover:bg-purple-700' : 'bg-green-600 hover:bg-green-700'}`}>
              {loading ? 'Signing in…' : `Sign In`}
            </button>
          </form>

          <div className="text-center mt-4 space-y-1 text-sm text-gray-400">
            <p><Link to="/login" className="hover:underline">← Back to role selection</Link></p>
          </div>
        </div>
      </div>
    </div>
  )
}
