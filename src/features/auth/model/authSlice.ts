import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import type { AuthState } from './types'
import { loginApi, logoutApi, meApi, refreshApi } from '@shared/api/mockAuth'
import { clearTokens, isAccessExpired, readTokens, saveTokens } from '@shared/lib/tokenStorage'

const initialState: AuthState = {
  user: null,
  token: null,
  refreshToken: null,
  expiresAt: null,
  status: 'idle',
  error: null,
  initialized: false,
}

export const initSession = createAsyncThunk('auth/initSession', async () => {
  const { accessToken, refreshToken, expiresAt } = readTokens()
  if (!accessToken || !refreshToken || !expiresAt) return { user: null, token: null, refreshToken: null, expiresAt: null }
  try {
    if (isAccessExpired(expiresAt)) {
      const refreshed = await refreshApi(refreshToken)
      const me = await meApi(refreshed.token)
      const newExpires = refreshed.expiresAt
      saveTokens({ accessToken: refreshed.token, refreshToken, expiresAt: newExpires, remember: true })
      return { user: me.user, token: refreshed.token, refreshToken, expiresAt: newExpires }
    }
    const me = await meApi(accessToken)
    return { user: me.user, token: accessToken, refreshToken, expiresAt }
  } catch {
    clearTokens()
    return { user: null, token: null, refreshToken: null, expiresAt: null }
  }
})

export const login = createAsyncThunk(
  'auth/login',
  async (params: { email: string; password: string; remember: boolean }, { rejectWithValue }) => {
    try {
      const res = await loginApi({ email: params.email, password: params.password })
      saveTokens({ accessToken: res.token, refreshToken: res.refreshToken, expiresAt: res.expiresAt, remember: params.remember })
      return { user: res.user, token: res.token, refreshToken: res.refreshToken, expiresAt: res.expiresAt }
    } catch (e: any) {
      return rejectWithValue(e?.message || 'Ошибка входа')
    }
  }
)

export const logout = createAsyncThunk('auth/logout', async () => {
  await logoutApi()
  clearTokens()
  return true
})

export const tryRefresh = createAsyncThunk('auth/tryRefresh', async (_, { getState, rejectWithValue }) => {
  const state = getState() as { auth: AuthState }
  const refresh = state.auth.refreshToken
  if (!refresh) return rejectWithValue('Нет refresh токена')
  try {
    const { token, expiresAt } = await refreshApi(refresh)
    saveTokens({ accessToken: token, refreshToken: refresh, expiresAt, remember: true })
    const me = await meApi(token)
    return { token, expiresAt, user: me.user }
  } catch (e: any) {
    clearTokens()
    return rejectWithValue(e?.message || 'Рефреш не удался')
  }
})

const slice = createSlice({
  name: 'auth',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(initSession.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(initSession.fulfilled, (state, action) => {
        state.user = action.payload.user
        state.token = action.payload.token
        state.refreshToken = action.payload.refreshToken
        state.expiresAt = action.payload.expiresAt
        state.status = state.user ? 'authenticated' : 'idle'
        state.initialized = true
      })
      .addCase(initSession.rejected, (state) => {
        state.status = 'idle'
        state.initialized = true
      })

      .addCase(login.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(login.fulfilled, (state, action) => {
        state.user = action.payload.user
        state.token = action.payload.token
        state.refreshToken = action.payload.refreshToken
        state.expiresAt = action.payload.expiresAt
        state.status = 'authenticated'
      })
      .addCase(login.rejected, (state, action) => {
        state.status = 'error'
        state.error = (action.payload as string) || 'Ошибка входа'
      })

      .addCase(logout.fulfilled, (state) => {
        state.user = null
        state.token = null
        state.refreshToken = null
        state.expiresAt = null
        state.status = 'idle'
        state.error = null
      })

      .addCase(tryRefresh.fulfilled, (state, action) => {
        state.token = action.payload.token
        state.expiresAt = action.payload.expiresAt
        state.user = action.payload.user
        state.status = 'authenticated'
      })
      .addCase(tryRefresh.rejected, (state) => {
        state.user = null
        state.token = null
        state.refreshToken = null
        state.expiresAt = null
        state.status = 'idle'
      })
  },
})

export const authReducer = slice.reducer


