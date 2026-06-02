import { useState } from 'react'
import Navbar from '../components/Navbar'

const INFO = [
  { icon: '📧', label: 'Email', value: 'support@meditriage.ai' },
  { icon: '📞', label: 'Phone', value: '+1 (800) MED-TRIAGE' },
  { icon: '🏢', label: 'Address', value: '123 Healthcare Blvd, Medical District' },
  { icon: '🕐', label: 'Hours', value: 'Mon–Fri, 9 AM – 6 PM' },
]

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [submitted, setSubmitted] = useState(false)

  function set(k, v) { setForm(p => ({ ...p, [k]: v })) }

  function handleSubmit(e) {
    e.preventDefault()
    setSubmitted(true)
  }

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      <section className="bg-gradient-to-br from-blue-50 to-indigo-50 py-20 px-4 text-center">
        <div className="max-w-2xl mx-auto">
          <span className="inline-block bg-blue-100 text-blue-700 text-xs font-semibold px-3 py-1 rounded-full mb-6 uppercase tracking-wide">Contact Us</span>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">We'd love to hear from you</h1>
          <p className="text-gray-500 text-lg">Questions, feedback, or partnership enquiries — reach out anytime.</p>
        </div>
      </section>

      <section className="py-16 px-4">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-12">
          {/* Contact info */}
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-6">Get in Touch</h2>
            <div className="space-y-5">
              {INFO.map(i => (
                <div key={i.label} className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-xl flex-shrink-0">
                    {i.icon}
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 uppercase tracking-wide">{i.label}</p>
                    <p className="text-gray-700 font-medium">{i.value}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 bg-amber-50 border border-amber-200 rounded-xl p-4">
              <p className="text-amber-800 text-sm font-medium mb-1">⚠️ Medical Emergency?</p>
              <p className="text-amber-700 text-sm">Do not use this form in a medical emergency. Call <strong>911</strong> or your local emergency services immediately.</p>
            </div>
          </div>

          {/* Contact form */}
          <div className="card">
            {submitted ? (
              <div className="text-center py-8">
                <div className="text-5xl mb-4">✅</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Message Sent!</h3>
                <p className="text-gray-500">Thanks for reaching out. We'll get back to you within 24 hours.</p>
                <button onClick={() => { setSubmitted(false); setForm({ name:'', email:'', subject:'', message:'' }) }}
                  className="btn-secondary mt-6 text-sm">Send another message</button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                  <input required className="input-field" placeholder="John Doe"
                    value={form.name} onChange={e => set('name', e.target.value)} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email Address *</label>
                  <input required type="email" className="input-field" placeholder="you@example.com"
                    value={form.email} onChange={e => set('email', e.target.value)} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Subject *</label>
                  <input required className="input-field" placeholder="How can we help?"
                    value={form.subject} onChange={e => set('subject', e.target.value)} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Message *</label>
                  <textarea required rows={5} className="input-field resize-none" placeholder="Your message..."
                    value={form.message} onChange={e => set('message', e.target.value)} />
                </div>
                <button type="submit" className="btn-primary w-full py-3">Send Message</button>
              </form>
            )}
          </div>
        </div>
      </section>

      <footer className="bg-gray-900 text-gray-400 py-8 px-4 text-center text-sm">
        <p>© 2024 MediTriage. For triage assistance only — not a medical diagnosis tool.</p>
      </footer>
    </div>
  )
}
