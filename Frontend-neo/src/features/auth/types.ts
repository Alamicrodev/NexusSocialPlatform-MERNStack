// Types for auth feature

export interface AuthUser {
  _id: string
  username: string
  email: string
  role: string
  permissions: string[]
}

export interface LoginPayload {
  email: string
  password: string
}

export interface SignupPayload {
  username: string
  email: string
  password: string
  confirmPassword: string
  referredBy?: string
}

export interface ForgotPasswordPayload {
  email: string
}

export interface ResetPasswordPayload {
  password: string
  confirmPassword: string
  token: string
}

export interface LoginResponseData {
  accessToken: string
  user: AuthUser
}

// refresh-token doesn't return `permissions` per the swagger doc — modeled honestly
export interface RefreshResponseData {
  accessToken: string
  user: Omit<AuthUser, 'permissions'>
}