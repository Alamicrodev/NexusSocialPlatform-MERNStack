import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { AuthUser } from './types'

//authSlice for reduxStore

interface AuthState {
  user: AuthUser | null
  accessToken: string | null
  isInitialized: boolean // has the silent-refresh-on-load attempt finished?
}

const initialState: AuthState = {
  user: null,
  accessToken: null,
  isInitialized: false,
}
 
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ user: AuthUser | Omit<AuthUser, 'permissions'>; accessToken: string }>
    ) => {
      state.user = { permissions: [], ...action.payload.user }
      state.accessToken = action.payload.accessToken
    },
    setAccessToken: (state, action: PayloadAction<string>) => {
      state.accessToken = action.payload
    },
    clearAuth: (state) => {
      state.user = null
      state.accessToken = null
    },
    setInitialized: (state) => {
      state.isInitialized = true
    },
  },
})
 
export const { setCredentials, setAccessToken, clearAuth, setInitialized } = authSlice.actions
export default authSlice.reducer