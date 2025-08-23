import React from 'react'
import type { Resume } from '../store/resume'

type Tpl = 'Classic' | 'Minimal' | 'Modern' | 'Creative'

export default function LivePreview({ data, template }: { data: Resume; template: string }) {
  const tpl = (template as Tpl) || 'Classic'
  if (tpl === 'Minimal') return <Minimal resume={data} />
  if (tpl === 'Modern') return <Modern resume={data} />
  if (tpl === 'Creative') return <Creative resume={data} />
  return <Classic resume={data} />
}

/* =========================
   Shared utils & atoms
========================= */

const nonEmpty = (s?: string | null) => !!s && String(s).trim().length > 0
const arr = <T,>(x?: T[]) => (Array.isArray(x) ? x.filter(Boolean) : [])
const hasAny = (x?: string[]) => arr(x).length > 0
const dotJoin = (parts: (string | null | undefined)[]) => parts.filter(nonEmpty).join(' • ')

function shortenUrl(u?: string | null) {
  if (!nonEmpty(u)) return ''
  let raw = String(u!)
  if (!/^https?:\/\//i.test(raw)) raw = 'https://' + raw
  try {
    const url = new URL(raw)
    const host = url.host
    const segs = url.pathname.split('/').filter(Boolean)
    const tail = segs.length ? '/' + segs.slice(0, 2).join('/') : ''
    return `${host}${tail}`
  } catch {
    return String(u)
  }
}

function ExtLink({ href, label }: { href?: string | null; label?: string }) {
  if (!nonEmpty(href)) return null
  let raw = String(href)
  if (!/^https?:\/\//i.test(raw)) raw = 'https://' + raw
  return (
    <a href={raw} target="_blank" rel="noreferrer" className="hover:underline text-blue-700">
      {label || shortenUrl(href)}
    </a>
  )
}

function SectionTitle({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <h3 className={`text-[10px] tracking-[0.18em] font-semibold uppercase text-neutral-600 ${className}`}>
      {children}
    </h3>
  )
}

function Hr({ className = '' }: { className?: string }) {
  return <hr className={`border-neutral-200 my-4 ${className}`} />
}

/* =========================
   Shared content blocks
========================= */

function Header({ r }: { r: Resume }) {
  const p = r.personal || ({} as any)
  return (
    <div className="flex items-start justify-between">
      <div>
        {nonEmpty(p.name) && <h1 className="text-[22px] font-semibold leading-tight">{p.name}</h1>}
        {nonEmpty(p.title) && <div className="text-[12px] text-neutral-600 mt-0.5">{p.title}</div>}
      </div>
      <div className="text-[11px] text-neutral-600 text-right">
        {dotJoin([p.email, p.phone, p.location])}
      </div>
    </div>
  )
}

function Summary({ r }: { r: Resume }) {
  const s = r.personal?.summary
  if (!nonEmpty(s)) return null
  return <div className="text-[12px] leading-relaxed">{s}</div>
}

function Links({ r }: { r: Resume }) {
  const l = r.links || ({} as any)
  const entries: { label: string; href?: string }[] = []
  if (nonEmpty(l.github)) entries.push({ label: 'GitHub', href: l.github })
  if (nonEmpty(l.linkedin)) entries.push({ label: 'LinkedIn', href: l.linkedin })
  if (nonEmpty(l.portfolio)) entries.push({ label: 'Portfolio', href: l.portfolio })
  if (!entries.length) return null
  return (
    <div className="space-y-1 text-[12px]">
      {entries.map((e, i) => (
        <div key={i} className="text-neutral-700">
          <span className="font-medium">{e.label}:</span> <ExtLink href={e.href} />
        </div>
      ))}
    </div>
  )
}

function SkillsInline({ r }: { r: Resume }) {
  const s = arr(r.skills)
  if (!s.length) return null
  return (
    <div className="text-[12px] text-neutral-800">
      {s.map((v, i) => (
        <span key={i} className="after:content-['•'] last-of-type:after:content-[''] after:px-2">
          {v}
        </span>
      ))}
    </div>
  )
}

function Bullets({ items }: { items?: string[] }) {
  const list = arr(items)
  if (!list.length) return null
  return (
    <ul className="list-disc ml-5 text-[12px] leading-relaxed mt-1 space-y-0.5">
      {list.map((b, i) => (
        <li key={i}>{b}</li>
      ))}
    </ul>
  )
}

function ExperienceList({ items }: { items?: Resume['experience'] }) {
  const list = arr(items)
  if (!list.length) return null
  return (
    <div className="space-y-3">
      {list.map((e, i) => (
        <div key={i}>
          <div className="flex items-baseline justify-between">
            <div className="font-medium">{dotJoin([e.role, e.company])}</div>
            {nonEmpty(e.period) && <div className="text-[11px] text-neutral-600">{e.period}</div>}
          </div>
          <Bullets items={e.bullets} />
        </div>
      ))}
    </div>
  )
}

const InternshipsList = ExperienceList

function ProjectsList({ items }: { items?: Resume['projects'] }) {
  const list = arr(items)
  if (!list.length) return null
  return (
    <div className="space-y-3">
      {list.map((p, i) => (
        <div key={i}>
          <div className="flex items-baseline justify-between">
            <div className="font-medium">{p.title}</div>
            <div className="text-[11px]"><ExtLink href={p.link} /></div>
          </div>
          {nonEmpty(p.description) && <div className="text-[12px] leading-relaxed mt-1">{p.description}</div>}
        </div>
      ))}
    </div>
  )
}

function EducationList({ items }: { items?: Resume['education'] }) {
  const list = arr(items)
  if (!list.length) return null
  return (
    <div className="space-y-2">
      {list.map((ed, i) => (
        <div key={i} className="flex items-baseline justify-between">
          <div>
            <div className="font-medium">{dotJoin([ed.degree, ed.school])}</div>
            {nonEmpty(ed.cgpa) && <div className="text-[11px] text-neutral-600 mt-0.5">CGPA: {ed.cgpa}</div>}
          </div>
          {nonEmpty(ed.year) && <div className="text-[11px] text-neutral-600">{ed.year}</div>}
        </div>
      ))}
    </div>
  )
}

function SimpleList({ items }: { items?: string[] }) {
  const list = arr(items)
  if (!list.length) return null
  return (
    <ul className="list-disc ml-5 text-[12px] leading-relaxed space-y-0.5">
      {list.map((x, i) => (
        <li key={i}>{x}</li>
      ))}
    </ul>
  )
}

/* =========================
   Template: Classic (2-col)
========================= */

function Classic({ resume: r }: { resume: Resume }) {
  return (
    <div className="text-[12px] leading-[1.55] text-neutral-900">
      <Header r={r} />
      {nonEmpty(r.personal?.summary) && (
        <>
          <Hr />
          <Summary r={r} />
        </>
      )}

      <div className="mt-5 grid grid-cols-12 gap-6">
        <aside className="col-span-12 md:col-span-4 space-y-5">
          {hasAny(r.skills) && (
            <div>
              <SectionTitle>Skills</SectionTitle>
              <div className="mt-2"><SkillsInline r={r} /></div>
            </div>
          )}
          <div>
            <SectionTitle>Links</SectionTitle>
            <div className="mt-2"><Links r={r} /></div>
          </div>
          {arr(r.education).length > 0 && (
            <div>
              <SectionTitle>Education</SectionTitle>
              <div className="mt-2"><EducationList items={r.education} /></div>
            </div>
          )}
          {hasAny(r.certifications) && (
            <div>
              <SectionTitle>Certifications</SectionTitle>
              <div className="mt-2"><SimpleList items={r.certifications} /></div>
            </div>
          )}
          {hasAny(r.achievements) && (
            <div>
              <SectionTitle>Achievements</SectionTitle>
              <div className="mt-2"><SimpleList items={r.achievements} /></div>
            </div>
          )}
          {hasAny(r.workshops) && (
            <div>
              <SectionTitle>Workshops</SectionTitle>
              <div className="mt-2"><SimpleList items={r.workshops} /></div>
            </div>
          )}
          {hasAny(r.seminars) && (
            <div>
              <SectionTitle>Seminars</SectionTitle>
              <div className="mt-2"><SimpleList items={r.seminars} /></div>
            </div>
          )}
        </aside>

        <main className="col-span-12 md:col-span-8 space-y-5">
          {arr(r.experience).length > 0 && (
            <div>
              <SectionTitle>Experience</SectionTitle>
              <div className="mt-2"><ExperienceList items={r.experience} /></div>
            </div>
          )}
          {arr(r.internships).length > 0 && (
            <div>
              <SectionTitle>Internships</SectionTitle>
              <div className="mt-2"><InternshipsList items={r.internships} /></div>
            </div>
          )}
          {arr(r.projects).length > 0 && (
            <div>
              <SectionTitle>Projects</SectionTitle>
              <div className="mt-2"><ProjectsList items={r.projects} /></div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

/* =========================
   Template: Minimal (1-col)
========================= */

function Minimal({ resume: r }: { resume: Resume }) {
  return (
    <div className="text-[12px] leading-[1.55] text-neutral-900">
      <Header r={r} />
      {nonEmpty(r.personal?.summary) && (
        <>
          <Hr />
          <Summary r={r} />
        </>
      )}

      <Hr />

      {hasAny(r.skills) && (
        <>
          <SectionTitle>Skills</SectionTitle>
          <div className="mt-2"><SkillsInline r={r} /></div>
          <Hr />
        </>
      )}

      {arr(r.experience).length > 0 && (
        <>
          <SectionTitle>Experience</SectionTitle>
          <div className="mt-2"><ExperienceList items={r.experience} /></div>
          <Hr />
        </>
      )}

      {arr(r.internships).length > 0 && (
        <>
          <SectionTitle>Internships</SectionTitle>
          <div className="mt-2"><InternshipsList items={r.internships} /></div>
          <Hr />
        </>
      )}

      {arr(r.projects).length > 0 && (
        <>
          <SectionTitle>Projects</SectionTitle>
          <div className="mt-2"><ProjectsList items={r.projects} /></div>
          <Hr />
        </>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <SectionTitle>Education</SectionTitle>
          <div className="mt-2"><EducationList items={r.education} /></div>
        </div>
        <div className="space-y-4">
          <div>
            <SectionTitle>Links</SectionTitle>
            <div className="mt-2"><Links r={r} /></div>
          </div>
          {hasAny(r.certifications) && (
            <div>
              <SectionTitle>Certifications</SectionTitle>
              <SimpleList items={r.certifications} />
            </div>
          )}
          {hasAny(r.achievements) && (
            <div>
              <SectionTitle>Achievements</SectionTitle>
              <SimpleList items={r.achievements} />
            </div>
          )}
          {hasAny(r.workshops) && (
            <div>
              <SectionTitle>Workshops</SectionTitle>
              <SimpleList items={r.workshops} />
            </div>
          )}
          {hasAny(r.seminars) && (
            <div>
              <SectionTitle>Seminars</SectionTitle>
              <SimpleList items={r.seminars} />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/* =========================
   Template: Modern (accent + timeline)
========================= */

function Modern({ resume: r }: { resume: Resume }) {
  const groups: Array<{ title: string; items?: Resume['experience'] }> = [
    { title: 'Experience', items: r.experience },
    { title: 'Internships', items: r.internships },
  ]
  return (
    <div className="text-[12px] leading-[1.55] text-neutral-900">
      <div className="flex">
        <div className="w-1.5 bg-indigo-700 rounded mr-4" />
        <div className="flex-1">
          <Header r={r} />
          {nonEmpty(r.personal?.summary) && <div className="mt-3"><Summary r={r} /></div>}
        </div>
      </div>

      <Hr className="mt-4" />

      <div className="grid grid-cols-12 gap-6">
        <section className="col-span-12 lg:col-span-7 space-y-6">
          {groups.map((g, gi) =>
            arr(g.items).length ? (
              <div key={gi}>
                <SectionTitle>{g.title}</SectionTitle>
                <div className="mt-3 space-y-6">
                  {arr(g.items).map((e, i, all) => (
                    <div key={i} className="relative pl-6">
                      <span className="absolute left-0 top-1.5 h-3 w-3 rounded-full border-2 border-indigo-700 bg-white" />
                      {i !== all.length - 1 && (
                        <span className="absolute left-1.5 top-4 bottom-[-12px] w-px bg-neutral-300" />
                      )}
                      <div className="flex items-baseline justify-between">
                        <div className="font-medium">{dotJoin([e.role, e.company])}</div>
                        {nonEmpty(e.period) && <div className="text-[11px] text-neutral-600">{e.period}</div>}
                      </div>
                      <Bullets items={e.bullets} />
                    </div>
                  ))}
                </div>
              </div>
            ) : null
          )}

          {arr(r.projects).length > 0 && (
            <div>
              <SectionTitle>Projects</SectionTitle>
              <div className="mt-2"><ProjectsList items={r.projects} /></div>
            </div>
          )}
        </section>

        <aside className="col-span-12 lg:col-span-5 space-y-5">
          {hasAny(r.skills) && (
            <div>
              <SectionTitle>Skills</SectionTitle>
              <div className="mt-2"><SkillsInline r={r} /></div>
            </div>
          )}
          <div>
            <SectionTitle>Links</SectionTitle>
            <div className="mt-2"><Links r={r} /></div>
          </div>
          {arr(r.education).length > 0 && (
            <div>
              <SectionTitle>Education</SectionTitle>
              <div className="mt-2"><EducationList items={r.education} /></div>
            </div>
          )}
          {hasAny(r.certifications) && (
            <div>
              <SectionTitle>Certifications</SectionTitle>
              <SimpleList items={r.certifications} />
            </div>
          )}
          {hasAny(r.achievements) && (
            <div>
              <SectionTitle>Achievements</SectionTitle>
              <SimpleList items={r.achievements} />
            </div>
          )}
          {hasAny(r.workshops) && (
            <div>
              <SectionTitle>Workshops</SectionTitle>
              <SimpleList items={r.workshops} />
            </div>
          )}
          {hasAny(r.seminars) && (
            <div>
              <SectionTitle>Seminars</SectionTitle>
              <SimpleList items={r.seminars} />
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}

/* =========================
   Template: Creative (subtle cards, still professional)
========================= */

function Creative({ resume: r }: { resume: Resume }) {
  return (
    <div className="text-[12px] leading-[1.55] text-neutral-900">
      <Header r={r} />
      {nonEmpty(r.personal?.summary) && <div className="mt-2"><Summary r={r} /></div>}

      <div className="mt-5 grid md:grid-cols-2 gap-5">
        <div className="space-y-5">
          {arr(r.projects).length > 0 && (
            <div className="rounded-lg border border-neutral-200 p-4">
              <SectionTitle>Projects</SectionTitle>
              <div className="mt-2"><ProjectsList items={r.projects} /></div>
            </div>
          )}
          {arr(r.experience).length > 0 && (
            <div className="rounded-lg border border-neutral-200 p-4">
              <SectionTitle>Experience</SectionTitle>
              <div className="mt-2"><ExperienceList items={r.experience} /></div>
            </div>
          )}
          {arr(r.internships).length > 0 && (
            <div className="rounded-lg border border-neutral-200 p-4">
              <SectionTitle>Internships</SectionTitle>
              <div className="mt-2"><InternshipsList items={r.internships} /></div>
            </div>
          )}
        </div>

        <div className="space-y-5">
          {hasAny(r.skills) && (
            <div className="rounded-lg border border-neutral-200 p-4">
              <SectionTitle>Skills</SectionTitle>
              <div className="mt-2"><SkillsInline r={r} /></div>
            </div>
          )}
          <div className="rounded-lg border border-neutral-200 p-4">
            <SectionTitle>Links</SectionTitle>
            <div className="mt-2"><Links r={r} /></div>
          </div>
          {arr(r.education).length > 0 && (
            <div className="rounded-lg border border-neutral-200 p-4">
              <SectionTitle>Education</SectionTitle>
              <div className="mt-2"><EducationList items={r.education} /></div>
            </div>
          )}
          {hasAny(r.certifications) && (
            <div className="rounded-lg border border-neutral-200 p-4">
              <SectionTitle>Certifications</SectionTitle>
              <SimpleList items={r.certifications} />
            </div>
          )}
          {hasAny(r.achievements) && (
            <div className="rounded-lg border border-neutral-200 p-4">
              <SectionTitle>Achievements</SectionTitle>
              <SimpleList items={r.achievements} />
            </div>
          )}
          {hasAny(r.workshops) && (
            <div className="rounded-lg border border-neutral-200 p-4">
              <SectionTitle>Workshops</SectionTitle>
              <SimpleList items={r.workshops} />
            </div>
          )}
          {hasAny(r.seminars) && (
            <div className="rounded-lg border border-neutral-200 p-4">
              <SectionTitle>Seminars</SectionTitle>
              <SimpleList items={r.seminars} />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
