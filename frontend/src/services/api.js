const API = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';
let csrfToken = '';

export async function refreshCsrf() {
  const response = await fetch(`${API}/auth/csrf`, { credentials: 'include' });
  if (!response.ok) throw new Error('Could not connect to the backend. Check that Spring Boot is running.');
  csrfToken = (await response.json()).token;
  return csrfToken;
}

export async function api(path, options = {}) {
  const method = options.method || 'GET';
  const headers = { ...options.headers };
  if (options.body) headers['Content-Type'] = 'application/json';
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    await refreshCsrf();
    headers['X-XSRF-TOKEN'] = csrfToken;
  }

  const response = await fetch(`${API}${path}`, { ...options, method, headers, credentials: 'include' });
  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.detail || data.message || 'That request could not be completed.');
  return data;
}
