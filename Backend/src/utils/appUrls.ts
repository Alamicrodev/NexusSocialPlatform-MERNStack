// PURPOSE: Build valid absolute URLs for backend links and frontend redirects.
// Using URL instead of joining strings keeps trailing slashes from creating paths like `//api`.

// Query values are strings, such as verification/reset tokens or redirect status flags.
type UrlParams = Record<string, string>

// Validate a configured public URL and return only its origin (scheme + host + optional port).
const getOrigin = (configuredUrl: string | undefined, settingName: string): string => {
  // Fail clearly when the required environment variable is absent or whitespace-only.
  if (!configuredUrl?.trim()) {
    throw new Error(`${settingName} must be configured as an absolute URL.`)
  }

  // Parse the configured value so malformed values cannot produce broken links.
  let url: URL
  try {
    url = new URL(configuredUrl.trim())
  } catch {
    throw new Error(`${settingName} must include a scheme and hostname, such as https://example.com.`)
  }

  // Accept only web URLs and require an actual host name.
  if (!['http:', 'https:'].includes(url.protocol) || !url.hostname) {
    throw new Error(`${settingName} must use http:// or https:// and include a hostname.`)
  }

  // The origin omits any trailing slash or path from the environment value.
  return url.origin
}

// Combine a validated origin, a path, and optional query parameters into one URL.
const buildUrl = (origin: string, path: string, params: UrlParams): string => {
  // URL handles slashes correctly even when the configured origin had a trailing slash.
  const url = new URL(path, origin)

  // URLSearchParams encodes tokens and other values safely for a query string.
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value)
  }

  // Return the canonical absolute URL string for emails or HTTP redirects.
  return url.toString()
}

// Return the backend's configured public origin for links that must reach API routes.
export const getBackendOrigin = (): string =>
  getOrigin(process.env.SERVER_URL, 'SERVER_URL')

// Build an absolute backend URL, such as the email verification API link.
export const buildBackendUrl = (path: string, params: UrlParams = {}): string =>
  buildUrl(getBackendOrigin(), path, params)

// Build an absolute frontend URL for password-reset links and auth redirects.
export const buildFrontendUrl = (path: string, params: UrlParams = {}): string =>
  buildUrl(getOrigin(process.env.CLIENT_URL, 'CLIENT_URL'), path, params)