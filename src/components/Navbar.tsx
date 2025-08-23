import { Link, useLocation } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { supabase } from '../lib/supabase'

export default function Navbar({ userEmail }: { userEmail?: string }) {
  const { pathname } = useLocation()
  return (
    <header className="sticky top-0 z-50 glass border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4">
        <Link to="/dashboard" className="font-black tracking-tight text-xl">Smart <span className="text-indigo-400">Resume</span></Link>
        <nav className="ml-auto flex items-center gap-2 text-sm">
          <Link to="/dashboard" className={`btn-ghost ${pathname==='/dashboard'?'neon-border':''}`}>Dashboard</Link>
          <Link to="/templates" className={`btn-ghost ${pathname==='/templates'?'neon-border':''}`}>Templates</Link>
          <Link to="/builder" className={`btn-ghost ${pathname==='/builder'?'neon-border':''}`}>Builder</Link>
          {userEmail && <span className="px-3 py-1 rounded-xl bg-white/5">{userEmail}</span>}
          <button
            onClick={async()=>{ await supabase.auth.signOut(); window.location.href='/'; }}
            className="btn-primary inline-flex items-center gap-2"
            title="Sign out"
          >
            <LogOut size={16}/> Logout
          </button>
        </nav>
      </div>
    </header>
  )
}