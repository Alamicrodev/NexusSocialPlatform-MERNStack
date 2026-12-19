
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { BrowserRouter } from 'react-router-dom'
import { store } from '@/app/store'
import { queryClient } from '@/lib/queryClient'
import { AuthInitializer } from '@/features/auth/components/AuthInitializer'
import { TooltipProvider } from "@/components/ui/tooltip"
import { SocketProvider } from './app/SocketProvider'
import { applyTheme, getStoredTheme } from './lib/theme'
import App from './App'
import { ImageViewerProvider } from '@/components/shared/ImageViewerProvider'
import './index.css'

applyTheme(getStoredTheme())

createRoot(document.getElementById('root')!).render(
  // <StrictMode>
    <Provider store={store}>                       {/* Redux Store Provider */}
      <QueryClientProvider client={queryClient}>   {/* TanStack Query Provider */}
        <TooltipProvider>        {/* Tooltip Provider, sort of a messaging popup provider */}
          <BrowserRouter>      
            <AuthInitializer>  {/*Shows spinning wheel if a request to get access token is being sent/has not been sent otherwise it shows children (login/signup/feed or whatever) */}
              <SocketProvider>              {/* Provides socket.io context throughout the App  */}
                  <ImageViewerProvider><App /></ImageViewerProvider>
              </SocketProvider>
            </AuthInitializer>
          </BrowserRouter>
          <ReactQueryDevtools initialIsOpen={false} />
        </TooltipProvider>
      </QueryClientProvider>
    </Provider>
  // </StrictMode>
)