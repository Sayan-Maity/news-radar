import { ENV } from '@/core/config/env';
import { getCookie, deleteCookie } from '@/shared/utils/cookie';

interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
}

export class ApiError extends Error {
  status: number;
  data?: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

export async function apiClient<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { params, headers, ...config } = options;

  let url = `${ENV.API_BASE_URL}${endpoint}`;
  if (params) {
    const searchParams = new URLSearchParams();
    for (const [key, val] of Object.entries(params)) {
      if (val !== undefined) searchParams.append(key, String(val));
    }
    const qs = searchParams.toString();
    if (qs) url += `?${qs}`;
  }

  const token = getCookie(ENV.TOKEN_KEY);

  const res = await fetch(url, {
    ...config,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(headers as Record<string, string>),
    },
  });

  if (res.status === 401) {
    deleteCookie(ENV.TOKEN_KEY);
    window.dispatchEvent(new Event('cms:unauthorized'));
    throw new ApiError('Session expired', 401);
  }

  if (!res.ok) {
    let message = `Request failed: ${res.status}`;
    try {
      const body = await res.json();
      message = body.errorMessage || body.message || message;
    } catch {}
    throw new ApiError(message, res.status);
  }

  return res.json();
}
