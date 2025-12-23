import api from './api';
import type { AuthResponse } from '../types';

function sanitizeToken(token: string | null | undefined): string | null {
  if (!token) return null;
  // remove surrounding whitespace and any stray spaces
  const t = token.trim().replace(/\s+/g, '');
  return isValidJwt(t) ? t : null;
}

function isValidJwt(token: string): boolean {
  // basic JWT format check: three dot-separated parts
  if (!token) return false;
  const parts = token.split('.');
  return parts.length === 3 && parts.every(p => p.length > 0);
}

export const authService = {
  async login(email: string, password: string): Promise<AuthResponse> {
    // backend expects `usernameOrEmail` field
    const response = await api.post<AuthResponse>('/auth/login', { usernameOrEmail: email, password });
    return response.data;
  },

  async register(username: string, email: string, password: string): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/auth/register', {
      username,
      email,
      password,
    });
    return response.data;
  },

  async getCurrentUser() {
    const response = await api.get('/auth/me');
    return response.data;
  },
  // utilities exposed for consumers
  sanitizeToken,
  isValidJwt,
};