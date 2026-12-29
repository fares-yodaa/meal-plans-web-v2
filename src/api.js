const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export function photoUrl(productId, version) {
  return API_URL + '/api/product-photos/' + productId + '?v=' + version;
}

export async function downloadFile(path, fileName) {
  let response;
  try {
    response = await fetch(API_URL + path, { headers: { Authorization: 'Bearer ' + localStorage.getItem('token') } });
  } catch {
    throw new Error('Cannot connect to the server. Please try again.');
  }
  if (!response.ok) {
    throw new Error('The file could not be downloaded. Please try again.');
  }

  const link = document.createElement('a');
  link.href = URL.createObjectURL(await response.blob());
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(link.href);
}

export async function api(path, options = {}) {
  const token = localStorage.getItem('token');
  const headers = { 'Content-Type': 'application/json' };

  if (token) {
    headers.Authorization = 'Bearer ' + token;
  }

  let response;
  try {
    response = await fetch(API_URL + path, {
      ...options,
      headers: { ...headers, ...options.headers }
    });
  } catch {
    throw new Error('Cannot connect to the server. Please try again.');
  }

  const data = response.status === 204 ? null : await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(data?.message || data?.error || 'Something went wrong. Please try again.');
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}
