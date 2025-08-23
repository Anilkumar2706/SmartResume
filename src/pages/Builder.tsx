import { useEffect, useMemo, useRef, useState } from 'react'
import Navbar from '../components/Navbar'
import GradientBG from '../components/GradientBG'
import Stepper from '../components/Stepper'
import { emptyResume, type Resume } from '../store/resume'
import LivePreview from '../components/LivePreview'
import { supabase } from '../lib/supabase'
import type { User } from '@supabase/supabase-js'
import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'

const TOTAL_STEPS = 6

export default function Builder({ user }: { user: User | null }) {
  const [step, setStep] = useState(1)
  const [template, setTemplate] = useState<string>('Classic')
  const [data, setData] = useState<Resume>(emptyResume)

  useEffect(() => {
    const t = localStorage.getItem('sr_template') || 'Classic'
    setTemplate(t)
  }, [])

  // Load
  useEffect(() => {
    ;(async () => {
      if (!user?.id) return
      const { data: row, error } = await supabase
        .from('resumes')
        .select('data, template, full_name, email, phone, location, last_step')
        .eq('user_id', user.id)
        .maybeSingle()
      if (!error && row) {
        if (row.template) setTemplate(row.template)
        if (typeof row.last_step === 'number') setStep(Math.min(Math.max(row.last_step, 1), TOTAL_STEPS))
        setData({ ...emptyResume, ...(row.data || {}) })
      }
    })()
  }, [user?.id])

  // PDF
  const pdfRef = useRef<HTMLDivElement>(null)
  async function exportPdf() {
    const node = pdfRef.current
    if (!node) return
    const canvas = await html2canvas(node, { scale: 2, useCORS: true, backgroundColor: '#ffffff' })
    const img = canvas.toDataURL('image/png')
    const pdf = new jsPDF('p', 'mm', 'a4')
    const pageW = pdf.internal.pageSize.getWidth()
    const pageH = pdf.internal.pageSize.getHeight()
    const imgW = pageW
    const imgH = (canvas.height * imgW) / canvas.width
    let posY = 0, remaining = imgH
    while (remaining > 0) {
      pdf.addImage(img, 'PNG', 0, -posY, imgW, imgH)
      remaining -= pageH
      if (remaining > 0) { pdf.addPage(); posY += pageH }
    }
    pdf.save('resume.pdf')
  }

  // Helpers
  function next() { setStep((s) => Math.min(TOTAL_STEPS, s + 1)) }
  function back() { setStep((s) => Math.max(1, s - 1)) }
  function update<K extends keyof Resume>(key: K, value: Resume[K]) { setData((p) => ({ ...p, [key]: value })) }

  // Save
  async function saveToCloud() {
    if (!user?.id) return alert('Sign in first')
    const full_name = data?.personal?.name || null
    const email     = data?.personal?.email || user.email || null
    const phone     = data?.personal?.phone || null
    const location  = data?.personal?.location || null

    const payload = {
      user_id: user.id,
      data,
      template,
      full_name,
      email,
      phone,
      location,
      last_step: step,
      updated_at: new Date().toISOString(),
    }

    const { error } = await supabase.from('resumes').upsert(payload, { onConflict: 'user_id' })
    if (error) alert(error.message)
    else alert('Saved!')
  }

  const canNext = useMemo(() => true, [step, data])

  return (
    <GradientBG>
      <Navbar userEmail={user?.email || ''} />
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* LEFT: FORM */}
        <div className="card">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 className="text-lg font-bold">Resume Builder</h2>
            <select
              className="input max-w-[180px] text-black bg-white border border-neutral-300 rounded-md"
              value={template}
              onChange={(e) => {
                setTemplate(e.target.value)
                localStorage.setItem('sr_template', e.target.value)
              }}
            >
              <option>Classic</option>
              <option>Minimal</option>
              <option>Modern</option>
              <option>Creative</option>
            </select>
          </div>

          <Stepper step={step} total={TOTAL_STEPS} />

          {step === 1 && <SectionPersonal data={data} onChange={(v) => update('personal', v)} />}
          {step === 2 && <SectionLinks data={data} onChange={(v) => update('links', v)} />}
          {step === 3 && <SectionExperience data={data} onChange={(v) => update('experience', v)} />}
          {step === 4 && <SectionProjects data={data} onChange={(v) => update('projects', v)} />}
          {step === 5 && <SectionEducation data={data} onChange={(v) => update('education', v)} />}
          {step === 6 && (
            <SectionOther
              data={data}
              onChangeSkills={(v) => update('skills', v)}
              onChangeAchievements={(v) => update('achievements', v)}
              onChangeCerts={(v) => update('certifications', v)}
              onChangeInternships={(v) => update('internships', v)}  // NEW
              onChangeWorkshops={(v) => update('workshops', v)}      // NEW
              onChangeSeminars={(v) => update('seminars', v)}        // NEW
            />
          )}

          <div className="mt-4 flex gap-2">
            <button className="btn-ghost" onClick={back} disabled={step === 1}>Back</button>
            <button className="btn-ghost" onClick={next} disabled={!canNext || step === TOTAL_STEPS}>Next</button>
            <button className="btn-primary ml-auto" onClick={saveToCloud}>Save to Cloud</button>
          </div>
        </div>

        {/* RIGHT: PREVIEW */}
        <div className="card lg:sticky lg:top-6 self-start">
          <div className="flex items-center gap-2 mb-3">
            <h2 className="text-lg font-bold">Live Preview</h2>
            <button className="btn-primary ml-auto" onClick={exportPdf}>Export PDF</button>
          </div>

          <div className="bg-white rounded-xl border border-white/20 p-4">
            <div className="h-[600px] overflow-y-auto border border-neutral-200 rounded-md shadow-sm bg-white">
              <div className="px-6 py-6">
                <LivePreview data={data} template={template} />
              </div>
            </div>
          </div>

          {/* Off-screen A4 for PDF */}
          <div
            ref={pdfRef}
            style={{ position: 'fixed', left: -10000, top: 0, width: 794, background: '#fff', padding: 0, zIndex: -1 }}
          >
            <div style={{ width: 794 }}>
              <div style={{ padding: 32 }}>
                <LivePreview data={data} template={template} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </GradientBG>
  )
}

/* ---------- small inputs ---------- */
function TextInput(props: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-sm">{props.label}</span>
      <input className="input" value={props.value} placeholder={props.placeholder} onChange={(e) => props.onChange(e.target.value)} />
    </label>
  )
}

function TextArea(props: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-sm">{props.label}</span>
      <textarea className="input min-h-[96px]" value={props.value} placeholder={props.placeholder} onChange={(e) => props.onChange(e.target.value)} />
    </label>
  )
}

function Chips(props: { label: string; values: string[]; onChange: (v: string[]) => void; placeholder?: string }) {
  const [text, setText] = useState('')
  function add() {
    const t = text.trim()
    if (!t) return
    props.onChange([...(props.values || []), t]); setText('')
  }
  function remove(i: number) { const c = [...(props.values || [])]; c.splice(i, 1); props.onChange(c) }
  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm">{props.label}</span>
      <div className="flex gap-2">
        <input className="input" value={text} placeholder={props.placeholder || 'Type and press Enter'} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} />
        <button className="btn-ghost" onClick={add}>Add</button>
      </div>
      <div className="flex flex-wrap gap-2">
        {(props.values || []).map((x, i) => (
          <span key={i} className="px-2 py-1 rounded-lg bg-white/10 text-sm flex items-center gap-2">
            {x}<button onClick={() => remove(i)} className="opacity-70">✕</button>
          </span>
        ))}
      </div>
    </div>
  )
}

/* ---------- sections ---------- */
function SectionPersonal({ data, onChange }: { data: Resume; onChange: (v: Resume['personal']) => void }) {
  const v = data.personal
  return (
    <div className="mt-4 grid sm:grid-cols-2 gap-3">
      <TextInput label="Name" value={v.name} placeholder="Your name" onChange={(x) => onChange({ ...v, name: x })} />
      <TextInput label="Title" value={v.title} placeholder="Your job title" onChange={(x) => onChange({ ...v, title: x })} />
      <TextInput label="Email" value={v.email} placeholder="your@email.com" onChange={(x) => onChange({ ...v, email: x })} />
      <TextInput label="Phone" value={v.phone} placeholder="+91 98765 43210" onChange={(x) => onChange({ ...v, phone: x })} />
      <TextInput label="Location" value={v.location} placeholder="City, Country" onChange={(x) => onChange({ ...v, location: x })} />
      <TextArea  label="Summary" value={v.summary} placeholder="2–3 lines about yourself" onChange={(x) => onChange({ ...v, summary: x })} />
    </div>
  )
}

function SectionLinks({ data, onChange }: { data: Resume; onChange: (v: Resume['links']) => void }) {
  const v = data.links
  return (
    <div className="mt-4 grid sm:grid-cols-2 gap-3">
      <TextInput label="GitHub"    value={v.github || ''}    placeholder="https://github.com/your-id" onChange={(x) => onChange({ ...v, github: x })} />
      <TextInput label="LinkedIn"  value={v.linkedin || ''}  placeholder="https://linkedin.com/in/your-id" onChange={(x) => onChange({ ...v, linkedin: x })} />
      <TextInput label="Portfolio" value={v.portfolio || ''} placeholder="https://your-portfolio.com" onChange={(x) => onChange({ ...v, portfolio: x })} />
    </div>
  )
}

function SectionExperience({ data, onChange }: { data: Resume; onChange: (v: Resume['experience']) => void }) {
  const [list, setList] = useState(data.experience || [])
  useEffect(() => setList(data.experience || []), [data.experience])
  useEffect(() => onChange(list), [list])
  function add() { setList([...(list || []), { company: '', role: '', period: '', bullets: [] }]) }
  return (
    <div className="mt-4">
      {(list || []).map((e, i) => (
        <div key={i} className="p-3 rounded-xl bg-white/5 mb-3">
          <div className="grid sm:grid-cols-3 gap-3">
            <TextInput label="Company" value={e.company} placeholder="Company" onChange={(v) => { const c = [...list]; c[i] = { ...c[i], company: v }; setList(c) }} />
            <TextInput label="Role"    value={e.role}    placeholder="Role"    onChange={(v) => { const c = [...list]; c[i] = { ...c[i], role: v }; setList(c) }} />
            <TextInput label="Period"  value={e.period}  placeholder="e.g., Jun 2024 — Present" onChange={(v) => { const c = [...list]; c[i] = { ...c[i], period: v }; setList(c) }} />
          </div>
          <Chips label="Bullets" values={e.bullets || []} placeholder="Impact statement…" onChange={(v) => { const c = [...list]; c[i] = { ...c[i], bullets: v }; setList(c) }} />
        </div>
      ))}
      <button className="btn-ghost" onClick={add}>+ Add experience</button>
    </div>
  )
}

function SectionProjects({ data, onChange }: { data: Resume; onChange: (v: Resume['projects']) => void }) {
  const [list, setList] = useState(data.projects || [])
  useEffect(() => setList(data.projects || []), [data.projects])
  useEffect(() => onChange(list), [list])
  function add() { setList([...(list || []), { title: '', description: '', link: '' }]) }
  return (
    <div className="mt-4">
      {(list || []).map((p, i) => (
        <div key={i} className="p-3 rounded-xl bg-white/5 mb-3">
          <div className="grid sm:grid-cols-2 gap-3">
            <TextInput label="Title" value={p.title} placeholder="Project title" onChange={(v) => { const c = [...list]; c[i] = { ...c[i], title: v }; setList(c) }} />
            <TextInput label="Link"  value={p.link || ''} placeholder="Project URL (optional)" onChange={(v) => { const c = [...list]; c[i] = { ...c[i], link: v }; setList(c) }} />
          </div>
          <TextArea label="Description" value={p.description} placeholder="What did you build? What impact?" onChange={(v) => { const c = [...list]; c[i] = { ...c[i], description: v }; setList(c) }} />
        </div>
      ))}
      <button className="btn-ghost" onClick={add}>+ Add project</button>
    </div>
  )
}

function SectionEducation({ data, onChange }: { data: Resume; onChange: (v: Resume['education']) => void }) {
  const [list, setList] = useState(data.education || [])
  useEffect(() => setList(data.education || []), [data.education])
  useEffect(() => onChange(list), [list])
  function add() { setList([...(list || []), { school: '', degree: '', year: '', cgpa: '' }]) }
  return (
    <div className="mt-4">
      {(list || []).map((ed, i) => (
        <div key={i} className="p-3 rounded-xl bg-white/5 mb-3 grid sm:grid-cols-4 gap-3">
          <TextInput label="School" value={ed.school} placeholder="College/School" onChange={(v) => { const c = [...list]; c[i] = { ...c[i], school: v }; setList(c) }} />
          <TextInput label="Degree" value={ed.degree} placeholder="e.g., B.Tech CSE" onChange={(v) => { const c = [...list]; c[i] = { ...c[i], degree: v }; setList(c) }} />
          <TextInput label="Year"   value={ed.year}   placeholder="e.g., 2021–2025" onChange={(v) => { const c = [...list]; c[i] = { ...c[i], year: v }; setList(c) }} />
          <TextInput label="CGPA"   value={ed.cgpa || ''} placeholder="e.g., 8.4 / 10" onChange={(v) => { const c = [...list]; c[i] = { ...c[i], cgpa: v }; setList(c) }} />
        </div>
      ))}
      <button className="btn-ghost" onClick={add}>+ Add education</button>
    </div>
  )
}

/* STEP 6: Skills + Achievements + Certifications + Internships + Workshops + Seminars */
function SectionOther(props: {
  data: Resume
  onChangeSkills: (v: string[]) => void
  onChangeAchievements: (v: string[]) => void
  onChangeCerts: (v: string[]) => void
  onChangeInternships: (v: Resume['internships']) => void
  onChangeWorkshops: (v: string[]) => void
  onChangeSeminars: (v: string[]) => void
}) {
  const [interns, setInterns] = useState(props.data.internships || [])
  useEffect(() => setInterns(props.data.internships || []), [props.data.internships])
  useEffect(() => props.onChangeInternships(interns), [interns])

  function addIntern() { setInterns([...(interns || []), { company: '', role: '', period: '', bullets: [] }]) }

  return (
    <div className="mt-4 grid gap-4">
      <Chips label="Skills"        values={props.data.skills || []}         onChange={props.onChangeSkills}        placeholder="e.g., Java, React, SQL" />
      <Chips label="Achievements"  values={props.data.achievements || []}   onChange={props.onChangeAchievements}  placeholder="e.g., Hackathon Winner" />
      <Chips label="Certifications"values={props.data.certifications || []} onChange={props.onChangeCerts}         placeholder="e.g., AWS Cloud Practitioner" />

      {/* Internships editor */}
      <div className="p-3 rounded-xl bg-white/5">
        <div className="font-medium mb-2">Internships</div>
        {(interns || []).map((e, i) => (
          <div key={i} className="p-3 rounded-xl bg-white/5 mb-3">
            <div className="grid sm:grid-cols-3 gap-3">
              <TextInput label="Organization" value={e.company} placeholder="Company/Org" onChange={(v) => { const c = [...interns]; c[i] = { ...c[i], company: v }; setInterns(c) }} />
              <TextInput label="Role"         value={e.role}    placeholder="Intern role" onChange={(v) => { const c = [...interns]; c[i] = { ...c[i], role: v }; setInterns(c) }} />
              <TextInput label="Period"       value={e.period}  placeholder="e.g., Jan–Mar 2025" onChange={(v) => { const c = [...interns]; c[i] = { ...c[i], period: v }; setInterns(c) }} />
            </div>
            <Chips label="Bullets" values={e.bullets || []} placeholder="What did you do?" onChange={(v) => { const c = [...interns]; c[i] = { ...c[i], bullets: v }; setInterns(c) }} />
          </div>
        ))}
        <button className="btn-ghost" onClick={addIntern}>+ Add internship</button>
      </div>

      <Chips label="Workshops" values={props.data.workshops || []} onChange={props.onChangeWorkshops} placeholder="e.g., React Bootcamp 2024" />
      <Chips label="Seminars"  values={props.data.seminars || []}  onChange={props.onChangeSeminars}  placeholder="e.g., AI in Healthcare" />
    </div>
  )
}
