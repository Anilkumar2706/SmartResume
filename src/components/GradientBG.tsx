export default function GradientBG({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen bg-black bg-grid bg-grid-size overflow-x-hidden">
      <div className="pointer-events-none absolute inset-0 bg-aurora animate-pulse" />
      <div className="relative w-full max-w-7xl mx-auto px-4 py-8">{children}</div>
    </div>
  )
}