import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'

export default function RegisterSelect() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Navbar />
      <div className="flex items-center justify-center py-20 px-4">
        <div className="max-w-2xl w-full">
          <div className="text-center mb-10">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Create an account</h1>
            <p className="text-gray-500">Who are you signing up as?</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Patient */}
            <button onClick={() => navigate('/register/patient')}
              className="bg-white rounded-2xl shadow-md p-8 border-2 border-transparent hover:border-blue-500 hover:shadow-lg transition-all text-left group">
              <div className="text-5xl mb-4">🧑‍⚕️</div>
              <h2 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                Patient
              </h2>
              <p className="text-gray-500 text-sm mb-4">
                Register to get AI-powered symptom assessment and triage — fast and free.
              </p>
              <span className="text-blue-600 text-sm font-semibold">Register as Patient →</span>
            </button>

            {/* Receptionist */}
            <div className="bg-white rounded-2xl shadow-md p-8 border border-gray-100 opacity-70 text-left">
              <div className="text-5xl mb-4">👩‍💼</div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">Receptionist</h2>
              <p className="text-gray-500 text-sm mb-4">
                Receptionist accounts are created by your clinic administrator.
                Please contact your administrator for credentials.
              </p>
              <button onClick={() => navigate('/login/receptionist')}
                className="text-green-600 text-sm font-semibold hover:underline">
                Already have credentials? Login →
              </button>
            </div>
          </div>

          <p className="text-center text-sm text-gray-500 mt-8">
            Already have an account?{' '}
            <button onClick={() => navigate('/login')} className="text-blue-600 hover:underline font-medium">
              Sign in
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}
