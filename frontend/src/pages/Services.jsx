import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import SeverityBadge, { ATTENTION_WINDOWS } from '../components/SeverityBadge'

const SERVICES = [
  {
    icon: '💬',
    title: 'AI Symptom Chat',
    desc: 'Patients describe symptoms in natural language. Gemini AI asks targeted follow-up questions — duration, severity scale, location, associated symptoms — building a complete clinical picture before assigning a severity level.',
    who: 'Patients',
  },
  {
    icon: '📊',
    title: 'Severity Assessment',
    desc: 'Every case is assigned one of five severity levels with a detailed AI rationale. The system considers patient age, existing conditions, medications, and allergies alongside reported symptoms.',
    who: 'AI Engine',
  },
  {
    icon: '📋',
    title: 'Receptionist Dashboard',
    desc: 'A real-time dashboard groups all completed triage cases by severity. Receptionists can view the full chat history, patient profile, and AI rationale — then mark cases as reviewed and schedule appointments.',
    who: 'Receptionists',
  },
  {
    icon: '👤',
    title: 'Patient Profiles',
    desc: 'Secure patient registration stores medical history, existing conditions, allergies, and medications. This profile is automatically loaded into every triage session, improving assessment accuracy.',
    who: 'Patients',
  },
  {
    icon: '🔔',
    title: 'Priority Alerts',
    desc: 'Emergency and Urgent cases appear at the top of the dashboard with colour-coded severity badges, ensuring reception staff can identify the most critical cases at a glance without scrolling.',
    who: 'Receptionists',
  },
  {
    icon: '📁',
    title: 'Case Management',
    desc: 'Receptionists can review cases, add internal notes, mark appointments as scheduled, and filter by severity level — all from the same dashboard without switching between tools.',
    who: 'Receptionists',
  },
]

const SEVERITIES = ['Emergency', 'Urgent', 'Severe', 'Medium', 'Low']

export default function Services() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      <section className="bg-gradient-to-br from-blue-50 to-indigo-50 py-20 px-4 text-center">
        <div className="max-w-3xl mx-auto">
          <span className="inline-block bg-blue-100 text-blue-700 text-xs font-semibold px-3 py-1 rounded-full mb-6 uppercase tracking-wide">Our Services</span>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Everything you need for smarter triage</h1>
          <p className="text-gray-500 text-lg">From patient intake to receptionist action — all in one seamless system.</p>
        </div>
      </section>

      {/* Service cards */}
      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SERVICES.map(s => (
            <div key={s.title} className="card hover:shadow-md transition-shadow border border-gray-100">
              <div className="flex items-start gap-3 mb-3">
                <span className="text-3xl">{s.icon}</span>
                <div>
                  <h3 className="font-bold text-gray-900">{s.title}</h3>
                  <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">{s.who}</span>
                </div>
              </div>
              <p className="text-gray-500 text-sm leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Severity levels */}
      <section className="bg-gray-50 py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-10">Severity Classification System</h2>
          <div className="space-y-3">
            {SEVERITIES.map(level => (
              <div key={level} className="bg-white rounded-xl border border-gray-100 px-6 py-4 flex items-center justify-between">
                <SeverityBadge severity={level} size="lg" />
                <p className="text-gray-500 text-sm">Attention within <strong>{ATTENTION_WINDOWS[level]}</strong></p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 px-4 text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Start your triage now</h2>
        <div className="flex gap-4 justify-center flex-wrap">
          <Link to="/register" className="btn-primary px-8 py-3">Patient Sign Up</Link>
          <Link to="/login/receptionist" className="btn-secondary px-8 py-3">Receptionist Login</Link>
        </div>
      </section>

      <footer className="bg-gray-900 text-gray-400 py-8 px-4 text-center text-sm">
        <p>© 2024 MediTriage. For triage assistance only — not a medical diagnosis tool.</p>
      </footer>
    </div>
  )
}
