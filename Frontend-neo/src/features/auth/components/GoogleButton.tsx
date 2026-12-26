import { api } from '@/lib/axios'

export function GoogleButton({label = 'Continue with Google'}: {label?: string}) {
    const href = `${api.defaults.baseURL ?? ''}/auth/google` 

    return (
        <a 
            href={href} 
            className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl border border-input bg-background px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
            <svg viewBox="0 0 48 48" className="h-4 w-4" aria-hidden="true"> 
             <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.19 3.61l6.84-6.84C35.4 2.53 30.98 0 24 0 14.62 0 6.51 5.38 3.13 12.91l7.98 6.19C12.43 13.05 17.78 9.5 24 9.5z"></path>
             <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z" />
             <path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z" />
             <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
            </svg>
      {label} 
      </a> 
    ) 
} 