import { useEffect } from 'react'
import { supabase } from '../lib/supabase'

export default function AuthCallback() {
  useEffect(() => {
    (async () => {
      try {
        // Supabase v2 sends ?code=... (sometimes ?auth_code=...)
        const url = new URL(window.location.href)
        const code =
          url.searchParams.get('code') || url.searchParams.get('auth_code')

        if (!code) {
          alert('Sign-in link is invalid or expired. Please try again.')
          window.location.replace('/auth')
          return
        }

        // v2 API: pass the string code
        const { error } = await supabase.auth.exchangeCodeForSession(code)
        if (error) throw error

        window.location.replace('/builder')
      } catch {
        alert('Could not complete sign-in. Please try again.')
        window.location.replace('/auth')
      }
    })()
  }, [])

  return <div style={{ padding: 24, color: '#fff' }}>Signing you in…</div>
}
