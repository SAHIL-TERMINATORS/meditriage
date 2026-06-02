import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'

const TEAM = [
  { name: 'AI Triage Engine', role: 'Powered by Google Gemini 2.5 Flash', icon: '🤖' },
  { name: 'Clinical Knowledge Base', role: 'Curated medical symptom database', icon: '📚' },
  { name: 'Secure Backend', role: 'FastAPI + SQLite with JWT auth', icon: '🔒' },
  { name: 'Real-time Dashboard', role: 'Live receptionist case management', icon: '📊' },
]

export default function About() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero */}
      <section className="bg-gradient-to-br from-blue-50 to-indigo-50 py-20 px-4 text-center">
        <div className="max-w-3xl mx-auto">
          <span className="inline-block bg-blue-100 text-blue-700 text-xs font-semibold px-3 py-1 rounded-full mb-6 uppercase tracking-wide">About Us</span>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Built to save time.<br />Designed to save lives.</h1>
          <p className="text-gray-500 text-lg leading-relaxed">
            MediTriage was built to solve a real problem: clinics receiving hundreds of appointment
            requests daily with no efficient way to identify which patients need urgent attention.
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="py-16 px-4">
        <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Our Mission</h2>
            <p className="text-gray-500 leading-relaxed mb-4">
              Every minute counts in healthcare. A patient with chest pain waiting behind a routine
              check-up isn't just inconvenient — it can be life-threatening.
            </p>
            <p className="text-gray-500 leading-relaxed mb-4">
              MediTriage uses the power of Google Gemini AI to conduct a conversational symptom
              assessment with each patient, referencing a comprehensive medical knowledge base to
              assign one of five severity levels.
            </p>
            <p className="text-gray-500 leading-relaxed">
              Receptionists see cases grouped by urgency — Emergency and Urgent at the top —
              so the right patients get care at the right time.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {TEAM.map(t => (
              <div key={t.name} className="card text-center hover:shadow-md transition-shadow">
                <div className="text-3xl mb-2">{t.icon}</div>
                <p className="font-semibold text-gray-900 text-sm">{t.name}</p>
                <p className="text-gray-400 text-xs mt-1">{t.role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="bg-gray-50 py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-10">Our Principles</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: '🎯', title: 'Accuracy First', desc: 'Severity assessments grounded in a curated medical knowledge base, not guesswork.' },
              { icon: '🤝', title: 'Patient-Centred', desc: 'Conversational, empathetic intake that respects patients and collects complete information.' },
              { icon: '⚠️', title: 'Responsible AI', desc: 'MediTriage is a triage tool only — always recommending professional care, never replacing it.' },
            ].map(v => (
              <div key={v.title} className="card text-center">
                <div className="text-3xl mb-3">{v.icon}</div>
                <h3 className="font-semibold text-gray-900 mb-2">{v.title}</h3>
                <p className="text-gray-500 text-sm">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Ready to get started?</h2>
        <div className="flex gap-4 justify-center">
          <Link to="/register" className="btn-primary px-8 py-3">Register as Patient</Link>
          <Link to="/services" className="btn-secondary px-8 py-3">View Services</Link>
        </div>
      </section>

      <footer className="bg-gray-900 text-gray-400 py-8 px-4 text-center text-sm">
        <p>© 2024 MediTriage. For triage assistance only — not a medical diagnosis tool.</p>
      </footer>
    </div>
  )
}
