// src/store/resume.ts
export type ExperienceItem = {
  company: string
  role: string
  period: string
  bullets: string[]
}

export type ProjectItem = {
  title: string
  description: string
  link?: string
}

export type EducationItem = {
  school: string
  degree: string
  year: string
  cgpa?: string
}

export type Resume = {
  personal: {
    name: string
    title: string
    email: string
    phone: string
    location: string
    summary: string
  }
  links: {
    github?: string
    linkedin?: string
    portfolio?: string
  }
  experience: ExperienceItem[]
  internships: ExperienceItem[]       // NEW
  projects: ProjectItem[]
  education: EducationItem[]          // cgpa added
  skills: string[]
  achievements: string[]
  certifications: string[]
  workshops: string[]                 // NEW
  seminars: string[]                  // NEW
}

export const emptyResume: Resume = {
  personal: { name: '', title: '', email: '', phone: '', location: '', summary: '' },
  links: {},
  experience: [],
  internships: [],
  projects: [],
  education: [],
  skills: [],
  achievements: [],
  certifications: [],
  workshops: [],
  seminars: [],
}
