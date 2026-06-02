import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'

const ROLES = [
  {
    icon: '🧑‍⚕️',
    title: 'Patient',
    desc: 'Log in to describe your symptoms and receive an AI-powered triage assessment.',
    cta: 'Patient Login →',
    color: 'hover:border-blue-500',
    ctaColor: 'text-blue-600',
    path: '/login/patient',
  },
  {
    icon: '👩‍💼',
    title: 'Receptionist',
    desc: 'Log in to view the patient dashboard and manage triage cases by severity.',
    cta: 'Receptionist Login →',
    color: 'hover:border-green-500',
    ctaColor: 'text-green-600',
    path: '/login/receptionist',
  },
  {
    icon: '🛡️',
    title: 'Administrator',
    desc: 'Log in to manage staff accounts, receptionists, and system settings.',
    cta: 'Admin Login →',
    color: 'hover:border-purple-500',
    ctaColor: 'text-purple-600',
    path: '/login/admin',
  },
]

export default function LoginSelect() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Navbar />
      <div className="flex items-center justify-center py-20 px-4">
        <div className="max-w-3xl w-full">
          <div className="text-center mb-10">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome back</h1>
            <p className="text-gray-500">Who are you logging in as?</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {ROLES.map(r => (
              <button key={r.title} onClick={() => navigate(r.path)}
                className={`bg-white rounded-2xl shadow-md p-7 border-2 border-transparent ${r.color} hover:shadow-lg transition-all text-left group`}>
                <div className="text-4xl mb-3">{r.icon}</div>
                <h2 className="text-lg font-bold text-gray-900 mb-2">{r.title}</h2>
                <p className="text-gray-500 text-sm mb-4">{r.desc}</p>
                <span className={`text-sm font-semibold ${r.ctaColor}`}>{r.cta}</span>
              </button>
            ))}
          </div>

          <p className="text-center text-sm text-gray-500 mt-8">
            New patient?{' '}
            <button onClick={() => navigate('/register')} className="text-blue-600 hover:underline font-medium">
              Create an account
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}
