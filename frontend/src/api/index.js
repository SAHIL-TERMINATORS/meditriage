const BASE = '/api'

function getToken() {
  return localStorage.getItem('token')
}

async function request(method, path, body) {
  const headers = { 'Content-Type': 'application/json' }
  const token = getToken()
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Request failed' }))
    throw new Error(err.detail || 'Request failed')
  }
  return res.json()
}

export const api = {
  // Auth
  register: (data) => request('POST', '/auth/register', data),
  login:    (data) => request('POST', '/auth/login', data),

  // Chat
  createSession:  ()                    => request('POST', '/chat/sessions'),
  getSession:     (id)                  => request('GET',  `/chat/sessions/${id}`),
  listSessions:   ()                    => request('GET',  '/chat/sessions'),
  sendMessage:    (sessionId, content)  => request('POST', `/chat/sessions/${sessionId}/messages`, { content }),

  // Dashboard
  getCases:       ()         => request('GET',   '/dashboard/cases'),
  getCase:        (id)       => request('GET',   `/dashboard/cases/${id}`),
  updateReview:   (id, data) => request('PATCH', `/dashboard/cases/${id}/review`, data),
  getStats:       ()         => request('GET',   '/dashboard/stats'),
}
