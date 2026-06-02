import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api'
import SeverityBadge, { ATTENTION_WINDOWS } from './SeverityBadge'

function TypingIndicator() {
  return (
    <div className="flex gap-2 items-end mb-4">
      <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
        AI
      </div>
      <div className="bg-white border border-gray-200 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm">
        <div className="flex gap-1 items-center h-4">
          <div className="typing-dot" />
          <div className="typing-dot" />
          <div className="typing-dot" />
        </div>
      </div>
    </div>
  )
}

function ChatBubble({ msg }) {
  const isPatient = msg.role === 'patient'
  return (
    <div className={`chat-bubble flex gap-2 mb-4 ${isPatient ? 'flex-row-reverse' : 'flex-row'} items-end`}>
      {!isPatient && (
        <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
          AI
        </div>
      )}
      <div
        className={`max-w-[75%] rounded-2xl px-4 py-3 shadow-sm whitespace-pre-wrap text-sm leading-relaxed ${
          isPatient
            ? 'bg-blue-600 text-white rounded-br-sm'
            : 'bg-white border border-gray-200 text-gray-800 rounded-bl-sm'
        }`}
      >
        {msg.content}
      </div>
    </div>
  )
}

function AssessmentCard({ assessment }) {
  return (
    <div className="mx-4 mb-4 bg-white border-2 border-gray-200 rounded-2xl p-5 shadow-md">
      <div className="flex items-center gap-3 mb-4">
        <span className="text-2xl">📊</span>
        <div>
          <p className="font-bold text-gray-900">Triage Assessment Complete</p>
          <p className="text-xs text-gray-500">Your case has been submitted to the receptionist</p>
        </div>
      </div>

      <div className="flex items-center gap-3 mb-3">
        <span className="text-sm font-medium text-gray-600">Severity Level:</span>
        <SeverityBadge severity={assessment.severity} showWindow size="lg" />
      </div>

      <div className="bg-gray-50 rounded-xl p-4 mb-3">
        <p className="text-sm font-medium text-gray-700 mb-1">Summary</p>
        <p className="text-sm text-gray-600">{assessment.reason}</p>
      </div>

      {assessment.symptoms_identified?.length > 0 && (
        <div className="mb-3">
          <p className="text-sm font-medium text-gray-700 mb-2">Symptoms Identified</p>
          <div className="flex flex-wrap gap-2">
            {assessment.symptoms_identified.map((s, i) => (
              <span key={i} className="bg-blue-50 text-blue-700 text-xs px-3 py-1 rounded-full border border-blue-200">
                {s}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="bg-gray-50 rounded-xl p-4">
        <p className="text-sm font-medium text-gray-700 mb-1">AI Rationale</p>
        <p className="text-sm text-gray-600">{assessment.rationale}</p>
      </div>

      <p className="text-xs text-gray-400 mt-4 text-center">
        Expected attention window: <strong>{ATTENTION_WINDOWS[assessment.severity]}</strong>
      </p>
    </div>
  )
}

export default function PatientChat() {
  const navigate = useNavigate()
  const patientName = localStorage.getItem('patientName') || 'Patient'

  const [session, setSession]       = useState(null)
  const [messages, setMessages]     = useState([])
  const [input, setInput]           = useState('')
  const [loading, setLoading]       = useState(false)
  const [typing, setTyping]         = useState(false)
  const [assessment, setAssessment] = useState(null)
  const [complete, setComplete]     = useState(false)
  const [error, setError]           = useState('')

  const bottomRef = useRef(null)
  const inputRef  = useRef(null)

  useEffect(() => {
    initSession()
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, typing])

  async function initSession() {
    setLoading(true)
    try {
      const s = await api.createSession()
      setSession(s)
      setMessages(s.messages || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleSend(e) {
    e.preventDefault()
    if (!input.trim() || typing || complete) return

    const text = input.trim()
    setInput('')

    const optimistic = { id: Date.now(), role: 'patient', content: text, created_at: new Date().toISOString() }
    setMessages(prev => [...prev, optimistic])
    setTyping(true)
    setError('')

    try {
      const res = await api.sendMessage(session.id, text)
      setMessages(prev => [...prev, res.message])

      if (res.assessment) {
        setAssessment(res.assessment)
        setComplete(true)
      }
    } catch (err) {
      const isRateLimit = err.message.includes('rate-limit') || err.message.includes('429')
      setError(isRateLimit
        ? 'The AI is busy — please wait a few seconds and try again.'
        : err.message
      )
      setMessages(prev => prev.filter(m => m.id !== optimistic.id))
      setInput(text) // restore input so user can resend
    } finally {
      setTyping(false)
      inputRef.current?.focus()
    }
  }

  function handleLogout() {
    localStorage.clear()
    navigate('/login')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="text-4xl mb-3 animate-pulse">🏥</div>
          <p className="text-gray-500">Starting your triage session…</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold">
            AI
          </div>
          <div>
            <p className="font-semibold text-gray-900 text-sm">Medical Triage Assistant</p>
            <p className="text-xs text-green-600 flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full inline-block" />
              {complete ? 'Session complete' : 'Online'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-500 hidden sm:block">Hello, {patientName}</span>
          <button onClick={handleLogout} className="text-xs text-gray-400 hover:text-gray-600 transition-colors">
            Sign out
          </button>
        </div>
      </header>

      {/* Disclaimer banner */}
      <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-center">
        <p className="text-xs text-amber-700">
          ⚠️ This is a triage tool only — not a medical diagnosis. In an emergency, call <strong>911</strong> immediately.
        </p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 max-w-3xl mx-auto w-full">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 mb-4 text-sm">
            {error}
          </div>
        )}

        {messages.map(msg => <ChatBubble key={msg.id} msg={msg} />)}
        {typing && <TypingIndicator />}
        {assessment && <AssessmentCard assessment={assessment} />}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="bg-white border-t border-gray-200 px-4 py-3 sticky bottom-0">
        <div className="max-w-3xl mx-auto">
          {complete ? (
            <div className="text-center py-2">
              <p className="text-sm text-gray-500 mb-2">Your triage is complete. A receptionist will contact you shortly.</p>
              <button onClick={() => navigate('/')} className="btn-secondary text-sm">
                Return to Home
              </button>
            </div>
          ) : (
            <form onSubmit={handleSend} className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Describe your symptoms…"
                disabled={typing}
                className="input-field flex-1"
                autoFocus
              />
              <button
                type="submit"
                disabled={typing || !input.trim()}
                className="btn-primary px-5 flex items-center gap-1"
              >
                Send
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
