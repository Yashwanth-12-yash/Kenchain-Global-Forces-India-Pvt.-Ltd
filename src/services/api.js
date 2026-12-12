const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '');

async function parseResponse(res) {
  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : await res.text();
  if (!res.ok) {
    const msg =
      (data && typeof data === 'object' && (data.detail || data.message)) ||
      (typeof data === 'string' && data) ||
      `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return data;
}

export async function fetchHealth() {
  const res = await fetch(`${API_BASE}/health`);
  return parseResponse(res);
}

export async function submitRfq(formData) {
  const res = await fetch(`${API_BASE}/rfq`, {
    method: 'POST',
    body: formData,
  });
  return parseResponse(res);
}

export async function submitContactEnquiry(payload) {
  const res = await fetch(`${API_BASE}/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseResponse(res);
}

export async function trackEnquiry(referenceId, email) {
  const res = await fetch(`${API_BASE}/track`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reference_id: referenceId, email }),
  });
  return parseResponse(res);
}

export async function submitCareerApplication(formData) {
  const res = await fetch(`${API_BASE}/careers`, {
    method: 'POST',
    body: formData,
  });
  return parseResponse(res);
}

export async function trackCareerApplication(referenceId, email) {
  const res = await fetch(`${API_BASE}/careers/track`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reference_id: referenceId, email }),
  });
  return parseResponse(res);
}

export async function getDivisionRecommendations(payload) {
  const res = await fetch(`${API_BASE}/recommend`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseResponse(res);
}

export async function fetchAssistantStatus() {
  const res = await fetch(`${API_BASE}/assistant/status`);
  return parseResponse(res);
}

export async function sendAssistantChat(message, sessionId) {
  const res = await fetch(`${API_BASE}/assistant/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, session_id: sessionId }),
  });
  return parseResponse(res);
}

export async function fetchAdminDashboard(adminKey) {
  const res = await fetch(`${API_BASE}/admin/dashboard`, {
    headers: { 'X-Admin-Key': adminKey },
  });
  return parseResponse(res);
}

export async function fetchAdminEnquiries(adminKey, { search = '', status = '', division = '' } = {}) {
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  if (status) params.set('status', status);
  if (division) params.set('division', division);
  const res = await fetch(`${API_BASE}/admin/enquiries?${params.toString()}`, {
    headers: { 'X-Admin-Key': adminKey },
  });
  return parseResponse(res);
}

export async function updateAdminEnquiry(adminKey, referenceId, payload) {
  const res = await fetch(`${API_BASE}/admin/enquiries/${encodeURIComponent(referenceId)}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'X-Admin-Key': adminKey,
    },
    body: JSON.stringify(payload),
  });
  return parseResponse(res);
}

export async function fetchAdminCareers(adminKey, { search = '', status = '' } = {}) {
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  if (status) params.set('status', status);
  const res = await fetch(`${API_BASE}/admin/careers?${params.toString()}`, {
    headers: { 'X-Admin-Key': adminKey },
  });
  return parseResponse(res);
}

export async function updateAdminCareer(adminKey, referenceId, payload) {
  const res = await fetch(`${API_BASE}/admin/careers/${encodeURIComponent(referenceId)}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'X-Admin-Key': adminKey,
    },
    body: JSON.stringify(payload),
  });
  return parseResponse(res);
}
