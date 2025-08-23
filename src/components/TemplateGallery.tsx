import { useState, useEffect } from 'react'
import TemplateCard from './TemplateCard'
import GradientBG from './GradientBG'
import Navbar from './Navbar'
import { useNavigate } from 'react-router-dom'

const templates = ['Classic', 'Modern', 'Creative', 'Minimal']

export default function TemplateGallery() {
  const [active, setActive] = useState('Classic')
  const nav = useNavigate()

  useEffect(()=>{
    const saved = localStorage.getItem('sr_template')
    if (saved) setActive(saved)
  },[])

  function useSelected(){
    localStorage.setItem('sr_template', active)
    nav('/builder')
  }

  return (
    <GradientBG>
      <Navbar />
      <h1 className="text-2xl font-bold mt-6 mb-2">Choose a template</h1>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {templates.map(t => (
          <TemplateCard key={t} name={t} active={t===active} onSelect={()=>setActive(t)} />
        ))}
      </div>
      <div className="mt-6 flex gap-3">
        <button className="btn-ghost" onClick={()=>nav('/dashboard')}>Back</button>
        <button className="btn-primary" onClick={useSelected}>Use Selected</button>
      </div>
    </GradientBG>
  )
}