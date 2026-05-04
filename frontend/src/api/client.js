const STORAGE_TOKEN_KEY = 'kanban-token';
const STORAGE_USER_KEY = 'kanban-user';

async function request(path, options = {}) {
  const token = localStorage.getItem(STORAGE_TOKEN_KEY);
  const response = await fetch(path, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
    ...options,
  });

  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json') ? await response.json() : await response.text();

  if (!response.ok) {
    throw new Error(payload.message || 'Request failed.');
  }

  return payload;
}

export function getStoredAuth() {
  const token = localStorage.getItem(STORAGE_TOKEN_KEY);
  const userRaw = localStorage.getItem(STORAGE_USER_KEY);
  return {
    token,
    user: userRaw ? JSON.parse(userRaw) : null,
  };
}

export function setStoredAuth(token, user) {
  localStorage.setItem(STORAGE_TOKEN_KEY, token);
  localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(user));
}

export function clearStoredAuth() {
  localStorage.removeItem(STORAGE_TOKEN_KEY);
  localStorage.removeItem(STORAGE_USER_KEY);
}

export function login(payload) {
  return request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function register(payload) {
  return request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function fetchBoard(boardId) {
  return request(`/api/boards/${boardId}/columns`);
}

export function fetchAssignees() {
  return request('/api/assignees');
}

export function fetchUsers() {
  return request('/api/users');
}

export function createUser(payload) {
  return request('/api/users', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateUser(id, payload) {
  return request(`/api/users/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteUser(id) {
  return request(`/api/users/${id}`, {
    method: 'DELETE',
  });
}

export function createCard(payload) {
  return request('/api/cards', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateCard(id, payload) {
  return request(`/api/cards/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function moveCard(id, payload) {
  return request(`/api/cards/${id}/move`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteCard(id) {
  return request(`/api/cards/${id}`, {
    method: 'DELETE',
  });
}
