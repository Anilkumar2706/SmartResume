import { Routes, Route, Navigate } from 'react-router-dom'
import AuthPage from './pages/AuthPage'
import Dashboard from './pages/Dashboard'
import Builder from './pages/Builder'
import TemplateGallery from './components/TemplateGallery'
import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import { User } from '@supabase/supabase-js'
import AuthCallback from './pages/AuthCallback' // NEW

export default function App() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
      setLoading(false)
    })
    const { data: { subscription } } =
      supabase.auth.onAuthStateChange((_e, session) => {
        setUser(session?.user ?? null)
      })
    return () => { subscription.unsubscribe() }
  }, [])

  if (loading) return <div className="grid place-items-center min-h-screen">Loading…</div>

  return (
    <Routes>
      {/* public auth screens */}
      <Route path="/" element={user ? <Navigate to="/dashboard" /> : <AuthPage />} />
      <Route path="/auth" element={user ? <Navigate to="/dashboard" /> : <AuthPage />} />
      <Route path="/auth/callback" element={<AuthCallback />} /> {/* NEW */}

      {/* protected */}
      <Route path="/dashboard" element={user ? <Dashboard user={user} /> : <Navigate to="/" />} />
      <Route path="/builder" element={user ? <Builder user={user} /> : <Navigate to="/" />} />
      <Route path="/templates" element={user ? <TemplateGallery /> : <Navigate to="/" />} />

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}
