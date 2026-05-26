import { APIResponse } from '../models/types';
import Constants from 'expo-constants';

const BASE_URL = __DEV__
  ? 'http://localhost:3000/v1'
  : (Constants.expoConfig?.extra?.apiUrl || 'https://api.petcircle.app/v1');

let authToken: string | null = null;

export function setToken(token: string | null) {
  authToken = token;
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown
): Promise<T> {
  let url = `${BASE_URL}${path}`;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (authToken) headers['Authorization'] = `Bearer ${authToken}`;

  const init: RequestInit = { method, headers };

  if (method === 'GET' && body && typeof body === 'object') {
    const params = new URLSearchParams(
      body as Record<string, string>
    ).toString();
    url += `?${params}`;
  } else if (body) {
    init.body = JSON.stringify(body);
  }

  const res = await fetch(url, init);
  const json: APIResponse<T> = await res.json();

  if (json.code !== 0) throw new Error(json.message || 'Request failed');
  if (json.data === undefined) throw new Error('No data returned');

  return json.data;
}

export const api = {
  get: <T>(path: string, params?: Record<string, string>) =>
    request<T>('GET', path, params),
  post: <T>(path: string, body?: unknown) =>
    request<T>('POST', path, body),
  put: <T>(path: string, body?: unknown) =>
    request<T>('PUT', path, body),
  del: (path: string) => request<void>('DELETE', path),
};
