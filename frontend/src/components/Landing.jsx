import { useNavigate } from 'react-router-dom'

export default function Landing() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full text-center">
        <div className="text-6xl mb-6">🏥</div>
        <h1 className="text-4xl font-bold text-gray-900 mb-3">MediTriage</h1>
        <p className="text-lg text-gray-600 mb-2">AI-Powered Medical Triage System</p>
        <p className="text-sm text-gray-500 mb-10">
          Powered by Google Gemini — helping clinics prioritize patient care
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Patient Portal */}
          <div className="bg-white rounded-2xl shadow-md p-8 border border-blue-100 hover:shadow-lg transition-shadow">
            <div className="text-4xl mb-4">🧑‍⚕️</div>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">I am a Patient</h2>
            <p className="text-gray-500 text-sm mb-6">
              Describe your symptoms through our AI chatbot and get triaged appropriately.
            </p>
            <div className="space-y-3">
              <button onClick={() => navigate('/login')} className="btn-primary w-full">
                Patient Login
              </button>
              <button onClick={() => navigate('/register')} className="btn-secondary w-full">
                New Patient? Register
              </button>
            </div>
          </div>

          {/* Receptionist Portal */}
          <div className="bg-white rounded-2xl shadow-md p-8 border border-green-100 hover:shadow-lg transition-shadow">
            <div className="text-4xl mb-4">📋</div>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">I am a Receptionist</h2>
            <p className="text-gray-500 text-sm mb-6">
              View and manage patient cases grouped by severity level.
            </p>
            <button onClick={() => navigate('/dashboard')} className="btn-primary w-full bg-green-600 hover:bg-green-700">
              Open Dashboard
            </button>
          </div>
        </div>

        <p className="text-xs text-gray-400 mt-8">
          ⚠️ This system is for triage assistance only. It is not a substitute for professional medical diagnosis.
          In an emergency, call 911 immediately.
        </p>
      </div>
    </div>
  )
}
