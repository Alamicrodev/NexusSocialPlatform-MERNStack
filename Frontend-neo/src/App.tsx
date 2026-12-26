import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { AppRouter } from '@/routes/AppRouter'
import { useMyProfile } from '@/features/settings/hooks/useMyProfile'
import { applyTheme } from '@/lib/theme'
import { recordAuthorOrigin } from '@/lib/navigation'

function App() {
  const { data: profile } = useMyProfile()
  const syncedUserId = useRef<string | null>(null)
  const location = useLocation()

  useEffect(() => {
    if (!profile) {
      syncedUserId.current = null
      return
    }
    if (syncedUserId.current !== profile.user._id) {
      applyTheme(profile.user.preferences.theme)
      syncedUserId.current = profile.user._id
    }
  }, [profile])

  // Remember the last non-author route so AuthorLayout's back button
  // returns to where the user entered the author dashboard from.
  useEffect(() => {
    recordAuthorOrigin(location.pathname, location.search, location.hash)
  }, [location.pathname, location.search, location.hash])

  return <AppRouter />
}

export default App