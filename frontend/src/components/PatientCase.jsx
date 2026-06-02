import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { api } from '../api'
import SeverityBadge, { ATTENTION_WINDOWS } from './SeverityBadge'

function InfoRow({ label, value }) {
  if (!value) return null
  return (
    <div className="py-2 border-b border-gray-100 last:border-0">
      <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</span>
      <p className="text-sm text-gray-800 mt-0.5">{value}</p>
    </div>
  )
}

function ChatLog({ messages }) {
  return (
    <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
      {messages.map(msg => (
        <div key={msg.id} className={`flex ${msg.role === 'patient' ? 'justify-end' : 'justify-start'}`}>
          <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
            msg.role === 'patient'
              ? 'bg-blue-600 text-white rounded-br-sm'
              : 'bg-gray-100 text-gray-800 rounded-bl-sm'
          }`}>
            <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
            <p className={`text-xs mt-1 ${msg.role === 'patient' ? 'text-blue-200' : 'text-gray-400'}`}>
              {msg.role === 'patient' ? 'Patient' : 'AI Assistant'} ·{' '}
              {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
        </div>
      ))}
    </div>
  )
}

// Format datetime-local value from an ISO string
function toDatetimeLocal(isoStr) {
  if (!isoStr) return ''
  const d = new Date(isoStr)
  const pad = n => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export default function PatientCase() {
  const { sessionId } = useParams()
  const navigate = useNavigate()

  const [caseData, setCaseData]       = useState(null)
  const [loading, setLoading]         = useState(true)
  const [saving, setSaving]           = useState(false)
  const [saved, setSaved]             = useState(false)
  const [error, setError]             = useState('')

  // Form state
  const [reviewed, setReviewed]               = useState(false)
  const [apptScheduled, setApptScheduled]     = useState(false)
  const [apptDate, setApptDate]               = useState('')
  const [apptNotes, setApptNotes]             = useState('')
  const [notes, setNotes]                     = useState('')

  useEffect(() => { load() }, [sessionId])

  async function load() {
    setLoading(true)
    try {
      const data = await api.getCase(Number(sessionId))
      setCaseData(data)
      const a = data.assessment
      setReviewed(a.reviewed)
      setApptScheduled(a.appointment_scheduled)
      setApptDate(toDatetimeLocal(a.appointment_date))
      setApptNotes(a.appointment_notes || '')
      setNotes(a.receptionist_notes || '')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleSave() {
    if (apptScheduled && !apptDate) {
      setError('Please select an appointment date and time.')
      return
    }
    setSaving(true)
    setSaved(false)
    setError('')
    try {
      await api.updateReview(Number(sessionId), {
        reviewed,
        appointment_scheduled: apptScheduled,
        appointment_date: apptScheduled && apptDate ? apptDate : null,
        appointment_notes: apptNotes,
        receptionist_notes: notes,
      })
      setSaved(true)
      await load()
      setTimeout(() => setSaved(false), 3000)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center"><div className="text-4xl mb-3 animate-pulse">🔍</div><p className="text-gray-500">Loading case…</p></div>
      </div>
    )
  }

  if (error && !caseData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button onClick={() => navigate('/dashboard')} className="btn-secondary">← Back to Dashboard</button>
        </div>
      </div>
    )
  }

  const { patient, assessment, messages } = caseData
  const symptoms = (() => { try { return JSON.parse(assessment.symptoms_identified) } catch { return [] } })()

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center gap-3 shadow-sm sticky top-0 z-10">
        <button onClick={() => navigate('/dashboard')} className="text-gray-400 hover:text-gray-600 transition-colors">
          ← Back
        </button>
        <div className="flex-1">
          <h1 className="font-bold text-gray-900">Case #{sessionId} — {patient.name}</h1>
          <p className="text-xs text-gray-500">Submitted {new Date(assessment.created_at).toLocaleString()}</p>
        </div>
        <SeverityBadge severity={assessment.severity} showWindow size="lg" />
      </header>

      <div className="max-w-6xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column */}
        <div className="space-y-5 lg:col-span-1">
          {/* Patient Profile */}
          <div className="card">
            <h2 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">🧑‍⚕️ Patient Profile</h2>
            <InfoRow label="Name"   value={patient.name} />
            <InfoRow label="Age"    value={patient.age ? `${patient.age} years` : null} />
            <InfoRow label="Gender" value={patient.gender} />
            <InfoRow label="Email"  value={patient.email} />
            <InfoRow label="Existing Conditions" value={patient.existing_conditions} />
            <InfoRow label="Medical History"     value={patient.medical_history} />
            <InfoRow label="Allergies"           value={patient.allergies} />
            <InfoRow label="Current Medications" value={patient.current_medications} />
          </div>

          {/* Severity Assessment */}
          <div className="card">
            <h2 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">📊 Triage Assessment</h2>
            <div className="mb-3"><SeverityBadge severity={assessment.severity} showWindow size="lg" /></div>
            <div className="bg-gray-50 rounded-xl p-3 mb-3">
              <p className="text-xs font-medium text-gray-500 mb-1">Summary</p>
              <p className="text-sm text-gray-700">{assessment.reason}</p>
            </div>
            {symptoms.length > 0 && (
              <div className="mb-3">
                <p className="text-xs font-medium text-gray-500 mb-2">Symptoms Identified</p>
                <div className="flex flex-wrap gap-1.5">
                  {symptoms.map((s, i) => (
                    <span key={i} className="bg-blue-50 text-blue-700 text-xs px-2.5 py-1 rounded-full border border-blue-200">{s}</span>
                  ))}
                </div>
              </div>
            )}
            <div className="bg-gray-50 rounded-xl p-3">
              <p className="text-xs font-medium text-gray-500 mb-1">AI Rationale</p>
              <p className="text-sm text-gray-700 leading-relaxed">{assessment.rationale}</p>
            </div>
          </div>

          {/* Receptionist Actions */}
          <div className="card">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">✏️ Receptionist Actions</h2>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-3 py-2 mb-3 text-sm">{error}</div>
            )}

            {/* Reviewed */}
            <div className="mb-4 p-3 bg-gray-50 rounded-xl">
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" checked={reviewed} onChange={e => setReviewed(e.target.checked)}
                  className="w-4 h-4 rounded text-blue-600" />
                <div>
                  <p className="text-sm font-medium text-gray-800">Mark as Reviewed</p>
                  {assessment.reviewed_at && (
                    <p className="text-xs text-gray-400 mt-0.5">
                      Reviewed {new Date(assessment.reviewed_at).toLocaleString()}
                      {assessment.reviewed_by && ` by ${assessment.reviewed_by.name}`}
                    </p>
                  )}
                </div>
              </label>
            </div>

            {/* Appointment scheduling */}
            <div className="mb-4 p-3 bg-gray-50 rounded-xl">
              <label className="flex items-center gap-3 cursor-pointer mb-3">
                <input type="checkbox" checked={apptScheduled} onChange={e => {
                  setApptScheduled(e.target.checked)
                  if (!e.target.checked) setApptDate('')
                }} className="w-4 h-4 rounded text-green-600" />
                <div>
                  <p className="text-sm font-medium text-gray-800">Schedule Appointment</p>
                  {assessment.appointment_date && !apptScheduled && (
                    <p className="text-xs text-gray-400 mt-0.5">
                      Previously: {new Date(assessment.appointment_date).toLocaleString()}
                    </p>
                  )}
                </div>
              </label>

              {apptScheduled && (
                <div className="space-y-2 ml-7">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      Appointment Date & Time *
                    </label>
                    <input
                      type="datetime-local"
                      className="input-field text-sm"
                      value={apptDate}
                      min={new Date().toISOString().slice(0, 16)}
                      onChange={e => setApptDate(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Appointment Notes</label>
                    <textarea rows={2} className="input-field text-sm resize-none"
                      placeholder="e.g. Dr. Smith, Room 3, bring ID"
                      value={apptNotes} onChange={e => setApptNotes(e.target.value)} />
                  </div>
                </div>
              )}

              {assessment.appointment_scheduled && assessment.appointment_date && (
                <div className="ml-7 mt-2 text-xs text-green-700 bg-green-50 rounded-lg px-3 py-2">
                  ✅ Appointment: <strong>{new Date(assessment.appointment_date).toLocaleString()}</strong>
                  {assessment.appointment_notes && <p className="mt-1">{assessment.appointment_notes}</p>}
                </div>
              )}
            </div>

            {/* Notes */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Internal Notes</label>
              <textarea rows={3} value={notes} onChange={e => setNotes(e.target.value)}
                placeholder="Add private receptionist notes…"
                className="input-field resize-none text-sm" />
            </div>

            <button onClick={handleSave} disabled={saving}
              className={`btn-primary w-full ${saved ? 'bg-green-600 hover:bg-green-600' : ''}`}>
              {saving ? 'Saving…' : saved ? '✓ Saved successfully!' : 'Save Changes'}
            </button>
          </div>
        </div>

        {/* Right column — Chat */}
        <div className="lg:col-span-2">
          <div className="card h-full">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              💬 Chat Interaction History
              <span className="ml-auto text-xs text-gray-400 font-normal">{messages.length} messages</span>
            </h2>
            <ChatLog messages={messages} />
          </div>
        </div>
      </div>
    </div>
  )
}
