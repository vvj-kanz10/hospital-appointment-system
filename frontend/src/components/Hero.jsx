import { useEffect, useState } from 'react'
import { ArrowRight, Sparkles } from 'lucide-react'

const examples = [
  { text: 'enikku muttu vedana aanu', department: 'Orthopaedics' },
  { text: 'मुझे दो दिन से बुखार है', department: 'General Medicine' },
  { text: 'காது வலிக்கிறது', department: 'ENT' },
  { text: 'my skin is itching a lot', department: 'Dermatology' },
]

// Splits text into whole letters, so Indian scripts don't break while typing
const split = (text) => Array.from(new Intl.Segmenter().segment(text), (s) => s.segment)

export default function Hero() {
  const [index, setIndex] = useState(0)
  const [count, setCount] = useState(0)

  const { text, department } = examples[index]
  const letters = split(text)
  const done = count >= letters.length

  useEffect(() => {
    const timer = setTimeout(() => {
      if (done) {
        setIndex((i) => (i + 1) % examples.length)
        setCount(0)
      } else {
        setCount((c) => c + 1)
      }
    }, done ? 2200 : 70)
    return () => clearTimeout(timer)
  }, [count, done])

  return (
        <div className="grid items-center gap-6 py-2 lg:grid-cols-[3fr_2fr]">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Say it your way.
          <span className="block text-teal-600">See the right doctor.</span>
        </h1>
        <p className="mt-2 text-slate-500">Describe the problem in your own language, then pick a time.</p>
      </div>

      <div className="space-y-2 rounded-2xl bg-teal-700 p-4 text-sm" aria-hidden="true">
        <div className="ml-auto flex min-h-10 w-4/5 items-center rounded-2xl rounded-br-sm bg-white px-3 py-2 text-slate-900">
          {letters.slice(0, count).join('')}
          <span className="ml-0.5 animate-pulse text-teal-600">|</span>
        </div>
        {/* key makes each example start with a fresh, hidden reply */}
        <div
          key={index}
          className={`flex w-4/5 items-center gap-2 rounded-2xl rounded-bl-sm bg-marigold px-3 py-2 text-slate-900 transition duration-500 ${done ? 'opacity-100' : 'translate-y-2 opacity-0'}`}
        >
          <Sparkles className="size-4 shrink-0" />
          <span className="font-semibold">{department}</span>
          <ArrowRight className="ml-auto size-4" />
        </div>
      </div>
    </div>
  )
}