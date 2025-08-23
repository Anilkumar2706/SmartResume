import { Link } from 'react-router-dom'
import { User } from '@supabase/supabase-js'
import Navbar from '../components/Navbar'
import GradientBG from '../components/GradientBG'

export default function Dashboard({ user }: { user: User }) {
  return (
    <GradientBG>
      <Navbar userEmail={user.email} />
      
      <div className="mt-8 text-center">
        <h1 className="text-3xl font-bold mb-4">Welcome to Smart Resume</h1>
        <p className="text-white/70 mb-8">Create professional resumes in minutes</p>
        
        <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          <Link to="/templates" className="card group hover:neon-border transition-all">
            <div className="text-4xl mb-4">🎨</div>
            <h3 className="font-semibold mb-2">Choose Template</h3>
            <p className="text-sm text-white/70">Select from beautiful resume templates</p>
          </Link>
          
          <Link to="/builder" className="card group hover:neon-border transition-all">
            <div className="text-4xl mb-4">📝</div>
            <h3 className="font-semibold mb-2">Build Resume</h3>
            <p className="text-sm text-white/70">Fill in your details step by step</p>
          </Link>
          
          <div className="card group">
            <div className="text-4xl mb-4">📤</div>
            <h3 className="font-semibold mb-2">Export & Share</h3>
            <p className="text-sm text-white/70">Download as PDF or share online</p>
          </div>
        </div>
        
        <div className="mt-12">
          <Link to="/builder" className="btn-primary text-lg px-8 py-4">
            Get Started
          </Link>
        </div>
      </div>
    </GradientBG>
  )
}