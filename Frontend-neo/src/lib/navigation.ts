const AUTHOR_ORIGIN_KEY = "nexus-author-origin";

export function recordAuthorOrigin(pathname: string, search: string, hash: string) {
  if (
    pathname.startsWith("/author") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/signup")
  ) {
    return;
  }
  try {
    sessionStorage.setItem(AUTHOR_ORIGIN_KEY, `${pathname}${search}${hash}`);
  } catch {
    // storage unavailable
  }
}

export function getAuthorOrigin(fallback = "/feed"): string {
  try {
    const origin = sessionStorage.getItem(AUTHOR_ORIGIN_KEY);
    return origin && !origin.startsWith("/author") ? origin : fallback;
  } catch {
    return fallback;
  }
}
