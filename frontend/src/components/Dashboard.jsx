import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api'
import SeverityBadge, { SEVERITY_STYLES } from './SeverityBadge'

const SEVERITY_ORDER = ['Emergency', 'Urgent', 'Severe', 'Medium', 'Low']

const SEVERITY_HEADER_STYLES = {
  Emergency: 'bg-red-600 text-white',
  Urgent:    'bg-orange-500 text-white',
  Severe:    'bg-yellow-500 text-white',
  Medium:    'bg-blue-600 text-white',
  Low:       'bg-green-600 text-white',
}

function StatCard({ label, value, color }) {
  return (
    <div className={`rounded-xl p-4 text-white ${color}`}>
      <p className="text-3xl font-bold">{value}</p>
      <p className="text-sm opacity-90 mt-1">{label}</p>
    </div>
  )
}

function CaseCard({ c, onClick }) {
  const symptoms = (() => {
    try { return JSON.parse(c.assessment.symptoms_identified) } catch { return [] }
  })()

  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-xl border-l-4 p-4 shadow-sm cursor-pointer hover:shadow-md transition-shadow ${
        c.assessment.severity === 'Emergency' ? 'border-red-500' :
        c.assessment.severity === 'Urgent'    ? 'border-orange-500' :
        c.assessment.severity === 'Severe'    ? 'border-yellow-500' :
        c.assessment.severity === 'Medium'    ? 'border-blue-500' : 'border-green-500'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <p className="font-semibold text-gray-900 truncate">{c.patient.name}</p>
            {c.assessment.reviewed && (
              <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">Reviewed</span>
            )}
            {c.assessment.appointment_scheduled && (
              <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Appt. Scheduled</span>
            )}
          </div>
          <p className="text-sm text-gray-600 line-clamp-2">{c.assessment.reason}</p>
          {symptoms.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {symptoms.slice(0, 3).map((s, i) => (
                <span key={i} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{s}</span>
              ))}
              {symptoms.length > 3 && <span className="text-xs text-gray-400">+{symptoms.length - 3} more</span>}
            </div>
          )}
        </div>
        <div className="flex flex-col items-end gap-1 flex-shrink-0">
          <p className="text-xs text-gray-400">
            {new Date(c.assessment.created_at).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
          </p>
          <p className="text-xs text-gray-500">Age {c.patient.age || 'N/A'} · {c.patient.gender || 'N/A'}</p>
        </div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const navigate = useNavigate()
  const [data, setData]     = useState(null)
  const [stats, setStats]   = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]   = useState('')
  const [filter, setFilter] = useState('All')

  useEffect(() => {
    load()
  }, [])

  async function load() {
    setLoading(true)
    try {
      const [cases, s] = await Promise.all([api.getCases(), api.getStats()])
      setData(cases)
      setStats(s)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="text-4xl mb-3 animate-pulse">📋</div>
          <p className="text-gray-500">Loading dashboard…</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🏥</span>
          <div>
            <h1 className="font-bold text-gray-900">MediTriage Dashboard</h1>
            <p className="text-xs text-gray-500">Receptionist View — Patient cases grouped by severity</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={load} className="btn-secondary text-sm py-1.5">↻ Refresh</button>
          <button onClick={() => { localStorage.removeItem('staffToken'); localStorage.removeItem('staffRole'); localStorage.removeItem('staffName'); navigate('/login/receptionist') }}
            className="text-sm text-red-400 hover:text-red-600 transition-colors">
            Sign out
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 mb-6 text-sm">
            {error}
          </div>
        )}

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
            <StatCard label="Total Cases"   value={stats.total_cases}    color="bg-gray-700" />
            <StatCard label="Unreviewed"    value={stats.unreviewed}     color="bg-indigo-600" />
            <StatCard label="Emergency"     value={stats.emergency_count} color="bg-red-600" />
            <StatCard label="Urgent"        value={stats.urgent_count}   color="bg-orange-500" />
          </div>
        )}

        {/* Severity filter tabs */}
        <div className="flex gap-2 flex-wrap mb-6">
          {['All', ...SEVERITY_ORDER].map(level => (
            <button
              key={level}
              onClick={() => setFilter(level)}
              className={`text-sm px-4 py-1.5 rounded-full border font-medium transition-colors ${
                filter === level
                  ? 'bg-gray-900 text-white border-gray-900'
                  : 'bg-white text-gray-600 border-gray-300 hover:border-gray-400'
              }`}
            >
              {level}
              {data && level !== 'All' && (
                <span className="ml-1.5 opacity-70">({data.severity_counts[level] || 0})</span>
              )}
            </button>
          ))}
        </div>

        {/* Case groups */}
        {data && SEVERITY_ORDER
          .filter(level => filter === 'All' || filter === level)
          .map(level => {
            const cases = data.grouped[level] || []
            if (cases.length === 0) return null
            return (
              <div key={level} className="mb-8">
                <div className={`flex items-center gap-3 px-4 py-2 rounded-t-xl ${SEVERITY_HEADER_STYLES[level]}`}>
                  <SeverityBadge severity={level} size="sm" />
                  <span className="font-semibold">{cases.length} case{cases.length !== 1 ? 's' : ''}</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 p-3 bg-gray-100 rounded-b-xl">
                  {cases.map(c => (
                    <CaseCard
                      key={c.session_id}
                      c={c}
                      onClick={() => navigate(`/dashboard/case/${c.session_id}`)}
                    />
                  ))}
                </div>
              </div>
            )
          })}

        {data && data.total === 0 && (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">📭</div>
            <p className="text-gray-500 text-lg">No triage cases yet</p>
            <p className="text-gray-400 text-sm mt-1">Completed patient sessions will appear here</p>
          </div>
        )}
      </div>
    </div>
  )
}
