// In production (Render static site), VITE_API_URL points to the backend service.
// In development, Vite proxies /api to localhost:8000.
const BASE = import.meta.env.VITE_API_URL || '/api'

const getToken     = () => localStorage.getItem('token')
const getStaffToken = () => localStorage.getItem('staffToken')

async function request(method, path, body, authType = 'patient') {
  const headers = { 'Content-Type': 'application/json' }
  const token = authType === 'staff' ? getStaffToken() : getToken()
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })

  if (!res.ok) {
    const err = await res.json().catch(() => null)
    const msg = err?.detail
      ? (typeof err.detail === 'string' ? err.detail : JSON.stringify(err.detail))
      : `Request failed (${res.status})`
    throw new Error(msg)
  }
  return res.json()
}

export const api = {
  // Patient auth
  register: (data) => request('POST', '/auth/register', data, 'none'),
  login:    (data) => request('POST', '/auth/login',    data, 'none'),

  // Staff auth (receptionist + admin use same endpoint)
  staffLogin: (data) => request('POST', '/auth/staff-login', data, 'none'),

  // Patient chat
  createSession: ()                   => request('POST', '/chat/sessions'),
  getSession:    (id)                  => request('GET',  `/chat/sessions/${id}`),
  sendMessage:   (sid, content)        => request('POST', `/chat/sessions/${sid}/messages`, { content }),

  // Dashboard (staff)
  getCases:     ()         => request('GET',   '/dashboard/cases',             undefined, 'staff'),
  getCase:      (id)       => request('GET',   `/dashboard/cases/${id}`,        undefined, 'staff'),
  updateReview: (id, data) => request('PATCH', `/dashboard/cases/${id}/review`, data,      'staff'),
  getStats:     ()         => request('GET',   '/dashboard/stats',              undefined, 'staff'),

  // Admin
  listStaff:    ()         => request('GET',    '/admin/staff',         undefined, 'staff'),
  createStaff:  (data)     => request('POST',   '/admin/staff',         data,      'staff'),
  updateStaff:  (id, data) => request('PATCH',  `/admin/staff/${id}`,   data,      'staff'),
  deleteStaff:  (id)       => request('DELETE', `/admin/staff/${id}`,   undefined, 'staff'),
  adminStats:   ()         => request('GET',    '/admin/stats',         undefined, 'staff'),
}
