import { api } from '@/lib/api'

export interface AuthPayload {
  token: string
  userId: string
  email: string
  displayName: string
}

export interface MePayload {
  id: string
  email: string
  displayName: string
}

export const authApi = {
  register: (data: { email: string; password: string; displayName: string }) =>
    api.post<AuthPayload>('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post<AuthPayload>('/auth/login', data),
  me: () => api.get<MePayload>('/auth/me'),
}