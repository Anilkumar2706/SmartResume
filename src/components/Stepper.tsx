export default function Stepper({ step, total }: { step: number; total: number }) {
  const pct = Math.round((step/total)*100)
  return (
    <div className="w-full">
      <div className="flex justify-between text-xs mb-2 opacity-80">
        <span>Step {step} of {total}</span>
        <span>{pct}%</span>
      </div>
      <div className="h-2 bg-white/10 rounded-full overflow-hidden">
        <div className="h-full bg-indigo-500" style={{width: `${pct}%`}} />
      </div>
    </div>
  )
}