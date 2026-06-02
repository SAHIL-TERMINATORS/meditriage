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
    <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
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

export default function PatientCase() {
  const { sessionId } = useParams()
  const navigate = useNavigate()

  const [caseData, setCaseData]   = useState(null)
  const [loading, setLoading]     = useState(true)
  const [saving, setSaving]       = useState(false)
  const [error, setError]         = useState('')
  const [notes, setNotes]         = useState('')
  const [reviewed, setReviewed]   = useState(false)
  const [apptScheduled, setApptScheduled] = useState(false)
  const [saved, setSaved]         = useState(false)

  useEffect(() => {
    load()
  }, [sessionId])

  async function load() {
    setLoading(true)
    try {
      const data = await api.getCase(Number(sessionId))
      setCaseData(data)
      setNotes(data.assessment.receptionist_notes || '')
      setReviewed(data.assessment.reviewed)
      setApptScheduled(data.assessment.appointment_scheduled)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleSave() {
    setSaving(true)
    setSaved(false)
    try {
      await api.updateReview(Number(sessionId), {
        reviewed,
        appointment_scheduled: apptScheduled,
        receptionist_notes: notes,
      })
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="text-4xl mb-3 animate-pulse">🔍</div>
          <p className="text-gray-500">Loading case…</p>
        </div>
      </div>
    )
  }

  if (error) {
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
  const symptoms = (() => {
    try { return JSON.parse(assessment.symptoms_identified) } catch { return [] }
  })()

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center gap-3 shadow-sm sticky top-0 z-10">
        <button onClick={() => navigate('/dashboard')} className="text-gray-400 hover:text-gray-600 transition-colors">
          ← Back
        </button>
        <div className="flex-1">
          <h1 className="font-bold text-gray-900">Patient Case #{sessionId}</h1>
          <p className="text-xs text-gray-500">
            {new Date(assessment.created_at).toLocaleString()}
          </p>
        </div>
        <SeverityBadge severity={assessment.severity} showWindow size="lg" />
      </header>

      <div className="max-w-6xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Patient info + assessment */}
        <div className="space-y-5 lg:col-span-1">
          {/* Patient Profile */}
          <div className="card">
            <h2 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <span>🧑‍⚕️</span> Patient Profile
            </h2>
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
            <h2 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <span>📊</span> Severity Assessment
            </h2>
            <div className="mb-3">
              <SeverityBadge severity={assessment.severity} showWindow size="lg" />
            </div>
            <div className="bg-gray-50 rounded-xl p-3 mb-3">
              <p className="text-xs font-medium text-gray-500 mb-1">Summary</p>
              <p className="text-sm text-gray-700">{assessment.reason}</p>
            </div>
            {symptoms.length > 0 && (
              <div className="mb-3">
                <p className="text-xs font-medium text-gray-500 mb-2">Symptoms Identified</p>
                <div className="flex flex-wrap gap-1.5">
                  {symptoms.map((s, i) => (
                    <span key={i} className="bg-blue-50 text-blue-700 text-xs px-2.5 py-1 rounded-full border border-blue-200">
                      {s}
                    </span>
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
            <h2 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <span>✏️</span> Receptionist Actions
            </h2>
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={reviewed}
                  onChange={(e) => setReviewed(e.target.checked)}
                  className="w-4 h-4 rounded text-blue-600"
                />
                <span className="text-sm text-gray-700">Mark as Reviewed</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={apptScheduled}
                  onChange={(e) => setApptScheduled(e.target.checked)}
                  className="w-4 h-4 rounded text-green-600"
                />
                <span className="text-sm text-gray-700">Appointment Scheduled</span>
              </label>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add internal notes…"
                  className="input-field resize-none text-sm"
                />
              </div>
              <button onClick={handleSave} disabled={saving} className="btn-primary w-full">
                {saving ? 'Saving…' : saved ? '✓ Saved!' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>

        {/* Right: Chat history */}
        <div className="lg:col-span-2">
          <div className="card h-full">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <span>💬</span> Chat Interaction History
              <span className="ml-auto text-xs text-gray-400 font-normal">{messages.length} messages</span>
            </h2>
            <ChatLog messages={messages} />
          </div>
        </div>
      </div>
    </div>
  )
}
