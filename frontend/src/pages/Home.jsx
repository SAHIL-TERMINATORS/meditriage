import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'

const FEATURES = [
  { icon: '🤖', title: 'Gemini AI Brain', desc: 'Powered by Google Gemini 2.5 Flash for accurate, intelligent symptom assessment.' },
  { icon: '⚡', title: 'Instant Triage', desc: 'Patients are assessed in minutes, not hours. Critical cases surface immediately.' },
  { icon: '📊', title: 'Live Dashboard', desc: 'Receptionists see all cases sorted by severity in real time — Emergency to Low.' },
  { icon: '🔒', title: 'Secure & Private', desc: 'JWT-based auth with encrypted storage. Patient data stays safe and private.' },
  { icon: '🏥', title: '5-Level Severity', desc: 'Emergency, Urgent, Severe, Medium, Low — each with a clear attention window.' },
  { icon: '💬', title: 'Conversational Intake', desc: 'A friendly chatbot collects symptoms naturally, just like talking to a nurse.' },
]

const STEPS = [
  { n: '01', title: 'Patient Registers', desc: 'Patient signs up with their medical history, conditions, and medications.' },
  { n: '02', title: 'AI Chat Triage', desc: 'Gemini asks targeted follow-up questions and assesses symptom severity.' },
  { n: '03', title: 'Receptionist Acts', desc: 'Cases appear on the dashboard grouped by priority — urgent cases on top.' },
]

const STATS = [
  { value: '< 5 min', label: 'Average triage time' },
  { value: '5 levels', label: 'Severity classification' },
  { value: '24 / 7', label: 'AI availability' },
  { value: '200+', label: 'Daily requests handled' },
]

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero */}
      <section className="bg-gradient-to-br from-blue-50 via-indigo-50 to-white py-24 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <span className="inline-block bg-blue-100 text-blue-700 text-xs font-semibold px-3 py-1 rounded-full mb-6 uppercase tracking-wide">
            AI-Powered Medical Triage
          </span>
          <h1 className="text-5xl sm:text-6xl font-extrabold text-gray-900 leading-tight mb-6">
            The right care,<br />
            <span className="text-blue-600">at the right time</span>
          </h1>
          <p className="text-xl text-gray-500 mb-10 max-w-2xl mx-auto leading-relaxed">
            MediTriage uses Google Gemini AI to assess patient symptoms instantly and help clinics
            prioritise care — so critical patients are never kept waiting.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="btn-primary px-8 py-4 text-base">
              Get Started as Patient →
            </Link>
            <Link to="/login/receptionist" className="btn-secondary px-8 py-4 text-base">
              Receptionist Login
            </Link>
          </div>
          <p className="text-xs text-gray-400 mt-4">
            ⚠️ Triage assistance only — not a substitute for professional medical diagnosis
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-blue-600 py-12 px-4">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center text-white">
          {STATS.map(s => (
            <div key={s.label}>
              <p className="text-3xl font-bold">{s.value}</p>
              <p className="text-blue-200 text-sm mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-gray-900 mb-3">Why MediTriage?</h2>
            <p className="text-gray-500 max-w-xl mx-auto">Everything your clinic needs to triage patients faster and smarter.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map(f => (
              <div key={f.title} className="card hover:shadow-md transition-shadow">
                <div className="text-3xl mb-3">{f.icon}</div>
                <h3 className="font-semibold text-gray-900 mb-2">{f.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-gray-900 mb-3">How It Works</h2>
            <p className="text-gray-500">Three simple steps from symptom to prioritised care.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {STEPS.map(s => (
              <div key={s.n} className="text-center">
                <div className="w-14 h-14 bg-blue-600 text-white rounded-2xl flex items-center justify-center text-xl font-bold mx-auto mb-4">
                  {s.n}
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{s.title}</h3>
                <p className="text-gray-500 text-sm">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-r from-blue-600 to-indigo-600 py-16 px-4 text-center text-white">
        <h2 className="text-3xl font-bold mb-4">Ready to transform your clinic's workflow?</h2>
        <p className="text-blue-100 mb-8 max-w-xl mx-auto">
          Join hundreds of patients already getting smarter, faster triage with MediTriage.
        </p>
        <Link to="/register" className="bg-white text-blue-600 font-semibold px-8 py-3 rounded-lg hover:bg-blue-50 transition-colors inline-block">
          Create Patient Account
        </Link>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-10 px-4 text-center text-sm">
        <p className="font-semibold text-white text-lg mb-2">🏥 MediTriage</p>
        <div className="flex justify-center gap-6 mb-4">
          <Link to="/"         className="hover:text-white transition-colors">Home</Link>
          <Link to="/about"    className="hover:text-white transition-colors">About</Link>
          <Link to="/services" className="hover:text-white transition-colors">Services</Link>
          <Link to="/contact"  className="hover:text-white transition-colors">Contact</Link>
        </div>
        <p>© 2024 MediTriage. For triage assistance only — not a medical diagnosis tool.</p>
      </footer>
    </div>
  )
}
