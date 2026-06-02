import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api'
import Navbar from './Navbar'

const GENDERS = ['Male', 'Female', 'Non-binary', 'Prefer not to say']

export default function Register() {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [form, setForm] = useState({
    name: '', email: '', password: '', age: '', gender: '',
    existing_conditions: '', medical_history: '', allergies: '', current_medications: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function set(field, value) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const payload = { ...form, age: form.age ? parseInt(form.age) : null }
      const data = await api.register(payload)
      localStorage.setItem('token', data.access_token)
      localStorage.setItem('patientId', data.patient_id)
      localStorage.setItem('patientName', data.patient_name)
      navigate('/chat')
    } catch (err) {
      setError(err.message)
      setStep(1)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Navbar />
    <div className="flex items-center justify-center p-4 py-10">
      <div className="bg-white rounded-2xl shadow-md p-8 w-full max-w-lg">
        <div className="text-center mb-6">
          <div className="text-4xl mb-2">📋</div>
          <h1 className="text-2xl font-bold text-gray-900">Patient Registration</h1>
          <p className="text-gray-500 text-sm mt-1">Step {step} of 2</p>
          <div className="flex gap-2 justify-center mt-3">
            <div className={`h-1 w-16 rounded ${step >= 1 ? 'bg-blue-600' : 'bg-gray-200'}`} />
            <div className={`h-1 w-16 rounded ${step >= 2 ? 'bg-blue-600' : 'bg-gray-200'}`} />
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 mb-4 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={step === 2 ? handleSubmit : (e) => { e.preventDefault(); setStep(2) }}>
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                <input required className="input-field" placeholder="John Doe" value={form.name}
                  onChange={(e) => set('name', e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                <input type="email" required className="input-field" placeholder="you@example.com"
                  value={form.email} onChange={(e) => set('email', e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password *</label>
                <input type="password" required minLength={6} className="input-field" placeholder="Min. 6 characters"
                  value={form.password} onChange={(e) => set('password', e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Age</label>
                  <input type="number" min="0" max="120" className="input-field" placeholder="e.g. 34"
                    value={form.age} onChange={(e) => set('age', e.target.value)} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                  <select className="input-field" value={form.gender} onChange={(e) => set('gender', e.target.value)}>
                    <option value="">Select…</option>
                    {GENDERS.map(g => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>
              </div>
              <button type="submit" className="btn-primary w-full py-3">Next: Medical History →</button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Existing Medical Conditions
                </label>
                <textarea rows={2} className="input-field resize-none"
                  placeholder="e.g. Diabetes Type 2, Hypertension, Asthma"
                  value={form.existing_conditions}
                  onChange={(e) => set('existing_conditions', e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Previous Medical History</label>
                <textarea rows={2} className="input-field resize-none"
                  placeholder="e.g. Appendectomy 2019, Heart bypass 2021"
                  value={form.medical_history}
                  onChange={(e) => set('medical_history', e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Allergies</label>
                <input className="input-field" placeholder="e.g. Penicillin, Peanuts, Latex"
                  value={form.allergies} onChange={(e) => set('allergies', e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Current Medications</label>
                <input className="input-field" placeholder="e.g. Metformin 500mg, Lisinopril 10mg"
                  value={form.current_medications} onChange={(e) => set('current_medications', e.target.value)} />
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setStep(1)} className="btn-secondary flex-1 py-3">
                  ← Back
                </button>
                <button type="submit" disabled={loading} className="btn-primary flex-1 py-3">
                  {loading ? 'Creating account…' : 'Create Account'}
                </button>
              </div>
            </div>
          )}
        </form>

        <p className="text-center text-sm text-gray-600 mt-4">
          Already registered?{' '}
          <Link to="/login/patient" className="text-blue-600 hover:underline font-medium">Sign in</Link>
        </p>
      </div>
    </div>
    </div>
  )
}
