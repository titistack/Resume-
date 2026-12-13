const JSON_HEADERS = { 'Content-Type': 'application/json' };

export async function api(path, { method = 'GET', body, headers, ...rest } = {}) {
  const isForm = body instanceof FormData;
  const response = await fetch(`/api${path}`, {
    method,
    credentials: 'include',
    headers: isForm ? headers : { ...JSON_HEADERS, ...(headers || {}) },
    body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
    ...rest,
  });

  const text = await response.text();
  let data = {};
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = {};
    }
  }

  if (!response.ok) {
    const error = new Error(data.error || 'Something went wrong. Please try again.');
    error.status = response.status;
    error.errors = data.errors || null;
    throw error;
  }
  return data;
}

export const qs = (params) => {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') search.set(key, value);
  });
  const value = search.toString();
  return value ? `?${value}` : '';
};
