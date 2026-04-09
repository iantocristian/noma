const API_BASE = '/api';

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const data = await response.json().catch(() => ({ error: 'Network error', statusCode: response.status }));
    throw new Error(data.error || `HTTP ${response.status}`);
  }
  if (response.status === 204) return undefined as T;
  return response.json();
}

export const todoApi = {
  getAll: () => fetch(`${API_BASE}/todos`).then(r => handleResponse<import('../types/todo').Todo[]>(r)),

  create: (title: string) =>
    fetch(`${API_BASE}/todos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title }),
    }).then(r => handleResponse<import('../types/todo').Todo>(r)),

  update: (id: string, completed: boolean) =>
    fetch(`${API_BASE}/todos/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed }),
    }).then(r => handleResponse<import('../types/todo').Todo>(r)),

  remove: (id: string) =>
    fetch(`${API_BASE}/todos/${id}`, { method: 'DELETE' }).then(r => handleResponse<void>(r)),
};
