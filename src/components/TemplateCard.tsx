import { motion } from 'framer-motion'

function ClassicPreview() {
  return (
    <div className="p-4 text-left text-xs bg-white text-black w-full h-full overflow-hidden">
      <h2 className="text-base font-bold">John Doe</h2>
      <p className="text-[10px] text-gray-600">Email: john@example.com | (123) 456-7890</p>
      <h3 className="mt-2 font-semibold text-sm">Summary</h3>
      <p className="text-[10px]">Experienced software engineer with expertise in full stack development.</p>
      <h3 className="mt-2 font-semibold text-sm">Experience</h3>
      <p className="text-[10px] font-bold">Software Engineer - Company A</p>
      <p className="text-[10px]">Developed scalable applications using Java & React.</p>
      <h3 className="mt-2 font-semibold text-sm">Education</h3>
      <p className="text-[10px]">B.Tech in Computer Science</p>
      <h3 className="mt-2 font-semibold text-sm">Skills</h3>
      <p className="text-[10px]">Java, React, Node.js, SQL</p>
    </div>
  )
}

function ModernPreview() {
  return (
    <div className="p-4 text-left text-xs bg-gray-100 text-gray-800 w-full h-full overflow-hidden">
      <h2 className="text-base font-semibold text-blue-600">John Doe</h2>
      <p className="text-[10px]">Email: john@example.com | (123) 456-7890</p>
      <h3 className="mt-2 font-bold text-sm">Profile</h3>
      <p className="text-[10px]">Creative web developer passionate about building modern apps.</p>
      <h3 className="mt-2 font-bold text-sm">Work Experience</h3>
      <p className="text-[10px] font-bold">Frontend Developer - StartupX</p>
      <p className="text-[10px]">Built responsive UIs with React and Tailwind.</p>
      <h3 className="mt-2 font-bold text-sm">Education</h3>
      <p className="text-[10px]">B.Sc. in Information Technology</p>
      <h3 className="mt-2 font-bold text-sm">Key Skills</h3>
      <p className="text-[10px]">JavaScript, React, Tailwind, APIs</p>
    </div>
  )
}

function CreativePreview() {
  return (
    <div className="p-4 text-left text-xs bg-gradient-to-br from-purple-500 to-pink-500 text-white w-full h-full overflow-hidden">
      <h2 className="text-base font-extrabold">John Doe</h2>
      <p className="text-[10px] italic">Full Stack Innovator</p>
      <h3 className="mt-2 font-semibold text-sm">About Me</h3>
      <p className="text-[10px]">I love designing and coding creative applications.</p>
      <h3 className="mt-2 font-semibold text-sm">Projects</h3>
      <p className="text-[10px] font-bold">Portfolio Website</p>
      <p className="text-[10px]">Personal creative site built with animations.</p>
      <h3 className="mt-2 font-semibold text-sm">Education</h3>
      <p className="text-[10px]">Bachelor in Design & Technology</p>
      <h3 className="mt-2 font-semibold text-sm">Skills</h3>
      <p className="text-[10px]">React, Figma, CSS Animations</p>
    </div>
  )
}

function MinimalPreview() {
  return (
    <div className="p-4 text-left text-xs bg-white border border-gray-300 text-black w-full h-full overflow-hidden">
      <h2 className="text-base">John Doe</h2>
      <p className="text-[10px]">Email: john@example.com</p>
      <h3 className="mt-2 font-semibold text-sm">Experience</h3>
      <p className="text-[10px] font-bold">Software Engineer</p>
      <p className="text-[10px]">Worked on backend APIs and microservices.</p>
      <h3 className="mt-2 font-semibold text-sm">Education</h3>
      <p className="text-[10px]">B.Tech in Computer Engineering</p>
      <h3 className="mt-2 font-semibold text-sm">Skills</h3>
      <p className="text-[10px]">Java, Spring Boot, SQL</p>
    </div>
  )
}

const previews: Record<string, JSX.Element> = {
  Classic: <ClassicPreview />,
  Modern: <ModernPreview />,
  Creative: <CreativePreview />,
  Minimal: <MinimalPreview />,
}

export default function TemplateCard({ name, active, onSelect }: { name: string; active?: boolean; onSelect: () => void }) {
  return (
    <motion.button
      onClick={onSelect}
      className={`card w-full aspect-[3/4] flex items-center justify-center overflow-hidden rounded-2xl ${active ? 'neon-border' : ''}`}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      {previews[name]}
    </motion.button>
  )
}
