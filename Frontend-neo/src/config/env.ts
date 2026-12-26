
// Instead of scattering import.meta.env.VITE_API_BASE_URL (or any env) everywhere, centralize it once.
// If you rename an env var later, you fix it in one file.

function getEnvVar(key: string, fallback?: string): string {
  const value = import.meta.env[key] ?? fallback     //in vite, env vars are stored in this object: import.meta.env
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${key}`)
  }
  return value
}


export const env = {
  apiBaseUrl: getEnvVar('VITE_API_BASE_URL', '/api/v1'),
  socketUrl: getEnvVar('VITE_SOCKET_URL', window.location.origin),
} as const    // as const makes all properties in this object read only.
              // the const above only makes the variable env immutable, you can still change its properties.
