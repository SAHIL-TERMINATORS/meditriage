import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api'

const ROLE_STYLES = {
  admin:        'bg-purple-100 text-purple-700',
  receptionist: 'bg-green-100 text-green-700',
}

function CreateStaffModal({ onClose, onCreated }) {
  const [form, setForm] = useState({ name: '', username: '', email: '', password: '', role: 'receptionist' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.createStaff(form)
      onCreated()
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900">Create Staff Account</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
        </div>

        {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-2 mb-4 text-sm">{error}</div>}

        <form onSubmit={submit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Full Name *</label>
              <input required className="input-field text-sm" placeholder="Jane Smith"
                value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Username *</label>
              <input required className="input-field text-sm" placeholder="jane.smith"
                value={form.username} onChange={e => setForm(p => ({ ...p, username: e.target.value }))} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Email *</label>
            <input required type="email" className="input-field text-sm" placeholder="jane@clinic.com"
              value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Password *</label>
            <input required type="password" minLength={6} className="input-field text-sm" placeholder="Min. 6 characters"
              value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Role *</label>
            <select className="input-field text-sm" value={form.role}
              onChange={e => setForm(p => ({ ...p, role: e.target.value }))}>
              <option value="receptionist">Receptionist</option>
              <option value="admin">Administrator</option>
            </select>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1">
              {loading ? 'Creating…' : 'Create Account'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function AdminDashboard() {
  const navigate = useNavigate()
  const staffName = localStorage.getItem('staffName') || 'Admin'

  const [staff, setStaff]     = useState([])
  const [stats, setStats]     = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const [toggling, setToggling] = useState(null)

  useEffect(() => { load() }, [])

  async function load() {
    setLoading(true)
    try {
      const [s, st] = await Promise.all([api.listStaff(), api.adminStats()])
      setStaff(s)
      setStats(st)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function toggleActive(member) {
    setToggling(member.id)
    try {
      await api.updateStaff(member.id, { is_active: !member.is_active })
      await load()
    } catch (err) {
      setError(err.message)
    } finally {
      setToggling(null)
    }
  }

  async function deleteStaff(member) {
    if (!window.confirm(`Delete ${member.name}? This cannot be undone.`)) return
    try {
      await api.deleteStaff(member.id)
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  function logout() {
    localStorage.removeItem('staffToken')
    localStorage.removeItem('staffRole')
    localStorage.removeItem('staffName')
    navigate('/login/admin')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {showCreate && <CreateStaffModal onClose={() => setShowCreate(false)} onCreated={load} />}

      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🛡️</span>
          <div>
            <h1 className="font-bold text-gray-900">Admin Panel</h1>
            <p className="text-xs text-gray-500">Staff management & system overview</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/dashboard')} className="btn-secondary text-sm py-1.5">
            📋 Triage Dashboard
          </button>
          <span className="text-sm text-gray-500 hidden sm:block">Hello, {staffName}</span>
          <button onClick={logout} className="text-sm text-red-400 hover:text-red-600">Sign out</button>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-6">
        {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 mb-4 text-sm">{error}</div>}

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
            {[
              { label: 'Total Staff', value: stats.total_staff, color: 'bg-gray-700' },
              { label: 'Receptionists', value: stats.active_receptionists, color: 'bg-green-600' },
              { label: 'Admins', value: stats.admins, color: 'bg-purple-600' },
              { label: 'Total Cases', value: stats.total_cases, color: 'bg-blue-600' },
            ].map(s => (
              <div key={s.label} className={`${s.color} text-white rounded-xl p-4`}>
                <p className="text-3xl font-bold">{s.value}</p>
                <p className="text-sm opacity-80 mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        )}

        {/* Staff list */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Staff Accounts</h2>
            <button onClick={() => setShowCreate(true)} className="btn-primary text-sm py-2 px-4">
              + Add Staff
            </button>
          </div>

          {loading ? (
            <div className="py-16 text-center text-gray-400">Loading…</div>
          ) : (
            <div className="divide-y divide-gray-50">
              {staff.map(member => (
                <div key={member.id} className="px-6 py-4 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-lg flex-shrink-0">
                    {member.role === 'admin' ? '🛡️' : '👩‍💼'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-medium text-gray-900">{member.name}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${ROLE_STYLES[member.role]}`}>
                        {member.role}
                      </span>
                      {!member.is_active && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-600">Inactive</span>
                      )}
                    </div>
                    <p className="text-sm text-gray-500">@{member.username} · {member.email}</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      Created {new Date(member.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={() => toggleActive(member)}
                      disabled={toggling === member.id}
                      className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
                        member.is_active
                          ? 'bg-red-50 text-red-600 hover:bg-red-100'
                          : 'bg-green-50 text-green-600 hover:bg-green-100'
                      }`}
                    >
                      {toggling === member.id ? '…' : member.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                    <button onClick={() => deleteStaff(member)}
                      className="text-xs px-3 py-1.5 rounded-lg bg-gray-50 text-gray-500 hover:bg-red-50 hover:text-red-600 transition-colors">
                      Delete
                    </button>
                  </div>
                </div>
              ))}
              {staff.length === 0 && (
                <div className="py-16 text-center text-gray-400">No staff accounts found</div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
