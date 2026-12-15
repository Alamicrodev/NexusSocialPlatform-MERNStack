import { api } from '@/lib/axios'
import type { ApiResponse } from '@/types/api'
import type {
  LoginPayload,
  SignupPayload,
  ForgotPasswordPayload,
  ResetPasswordPayload,
  LoginResponseData,
  RefreshResponseData,
} from '../types'

// AuthInitializer can be mounted twice in development Strict Mode. Share the
// in-flight request so both effects don't try to rotate the same one-time token.
let refreshRequest: Promise<ApiResponse<RefreshResponseData>> | null = null

//This is a bunch of API calls for auth feature. 

// <ApiResponse<T>> is the expected return type of the api call. 
// This is what essentially the axios.post looks like. 
// axios.post<T>(url: string, data?: unknown): Promise<AxiosResponse<T>>


export async function loginRequest(payload: LoginPayload) {
  const { data } = await api.post<ApiResponse<LoginResponseData>>('/auth/login', payload)
  return data
}

export async function signupRequest(payload: SignupPayload) {
  const { data } = await api.post<ApiResponse<{ email: string }>>('/auth/signup', payload)
  return data
}

export async function logoutRequest() {
  console.log("calling logout");
  await api.post('/auth/logout')
}

export async function refreshTokenRequest() {
  if (!refreshRequest) {
    refreshRequest = api
      .post<ApiResponse<RefreshResponseData>>('/auth/refresh-token')
      .then(({ data }) => data)
      .finally(() => {
        refreshRequest = null
      })
  }
  return refreshRequest
}

export async function forgotPasswordRequest(payload: ForgotPasswordPayload) {
  await api.post('/auth/forgot-password', payload)
}

export async function resetPasswordRequest(payload: ResetPasswordPayload) {
  await api.post('/auth/reset-password', payload)
}

export async function resendVerificationRequest(email: string) {
  await api.post('/auth/resend-verification', { email })
}
