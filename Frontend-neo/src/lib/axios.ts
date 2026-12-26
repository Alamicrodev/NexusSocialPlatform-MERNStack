import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { env } from '@/config/env'
import { store } from '@/app/store'
import { setAccessToken, clearAuth } from '@/features/auth/authSlice'


// Creates a reusable Axios client that sends requests to your API and automatically includes the browser's HTTP-only refresh cookie.
export const api = axios.create({
  baseURL: env.apiBaseUrl,
  withCredentials: true, // sends the httpOnly refresh cookie automatically
})


// --- Request interceptor: attach access token to every request ---
//api.interceptors.request: registers a function that Axios will call on every single request made through this api instance. 
api.interceptors.request.use((config) => {           //function intakes config — an object describing the outgoing request (URL, method, headers, body, etc.) 
  const token = store.getState().auth.accessToken      //Reaches directly into the Redux store, pulls out accessToken from the auth slice of state. store.getState() is just a plain function, not a hook. So it can be called anywhere. 
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config                                      //must return that config (possibly modified) so Axios knows what to actually send.
})


// --- Response interceptor: handle 401 by refreshing the token(access token) once ---
let isRefreshing = false               //a flag: "is a token-refresh request currently in flight?", we will see why this is important later
let pendingQueue: {                    //an array of other failed requests that are waiting for that in-flight refresh to finish, each holding its own resolve/reject
  resolve: (token: string) => void     //Notice how in type it is an array of objects 
  reject: (err: unknown) => void
}[] = []


// resolves or rejects everyone waiting in pending queue, once the refresh finishes. (then empties pending queue)
function processQueue(error: unknown, token: string | null = null) {
  pendingQueue.forEach(({ resolve, reject }) => {
    if (error || !token) reject(error)
    else resolve(token)

  })
  pendingQueue = []
}


// actual response interceptor
api.interceptors.response.use(
  (response) => response,          // success case: pass through unchanged
  async (error: AxiosError) => {   // intercept the error case: the interesting part
    
    const originalRequest = error.config as InternalAxiosRequestConfig & {  //error.config is the original request's config, grabbing it lets us re-send that exact same request later.
      _retry?: boolean              //_retry is a custom flag (not a real Axios property) bolted onto the config to mark "we already tried retrying this once", preventing infinite retry loops.
    }

    const isAuthEndpoint = originalRequest.url?.includes('/auth/login') ||   //Boolean(Yes/No): orginal request itself was to get refresh token. 
      originalRequest.url?.includes('/auth/refresh-token')

    // Only Intercept if: 
    // response came as 401 (auth failure)
    // orignal request was not already retried. 
    // orignal request itself was not to get refreshToken. 
    if (error.response?.status !== 401 || originalRequest._retry || isAuthEndpoint) {
      return Promise.reject(error)   //Interceptor: these are not the cases that I know how to handle, so don't swallow this error, pass it back out.
    }                                //This reject is then defined in .catch() where the orignal request was sent. 

   

    if (isRefreshing) {
      // Another request already triggered a refresh token request, simply queue this one behind it
      return new Promise((resolve, reject) => {   //return a paused promise without immediately resolving and rejecting it. 
        pendingQueue.push({                       //this promise will be resolved/rejected when the pendingQueue is processed in the processQueue.
          resolve: (token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`
            resolve(api(originalRequest))       //we will resolve this promise in the new resolve function, making a new api call of the same orignal request with updated access token (). 
          },
          reject,
        })
      })
    }

    originalRequest._retry = true
    isRefreshing = true

    try {
      const { data } = await api.post('/auth/refresh-token')   
      const newAccessToken = data.data.accessToken   

      store.dispatch(setAccessToken(newAccessToken))    //setAccessToken is an action in redux auth slice.
      processQueue(null, newAccessToken)     //processQueue(error, accessToken)
 
      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`   //send the orignal  failed request back
      return api(originalRequest)  // call the orignal request and return it

    } catch (refreshError) {
      processQueue(refreshError, null)         
      store.dispatch(clearAuth())                 //dispatch the clearAuth action in authSlice. 
      window.location.href = '/login'             
      return Promise.reject(refreshError)         
    } finally {
      isRefreshing = false
    }
  }
)