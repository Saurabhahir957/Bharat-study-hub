import { useState } from 'react'

export default function CurrentCircuit({ question }: { question: string }) {
  const start = [question !== '7 (b)', question === '7 (a)']
  const [[s1, s2], set] = useState(start)
  const branch = s1 ? 1 / (1 / 6 + 1 / 3) : 6
  const resistance = 2 + branch + (s2 ? 0 : 4)
  const current = 12 / resistance
  const meter = (current * branch) / 6
  const status = (on: boolean) => (on ? 'closed' : 'open')
  const live = '#3980db'
  const passive = { stroke: 'currentColor', strokeDasharray: '4 4', opacity: 0.6 }
  return (
    <figure className="science-figure" data-circuit={question}>
      <figcaption>
        <strong>Explore the switches</strong>
        <br />
        Illustrative values for a 12 V ideal source. Solid lines show current paths.
      </figcaption>
      <svg
        viewBox="0 0 320 235"
        stroke={live}
        strokeWidth="2.3"
        fill="none"
        strokeLinejoin="round"
        role="img"
        aria-label={`S1 ${status(s1)}, S2 ${status(s2)}. ${s1 ? 'R1 and R2 share current.' : 'R2 is disconnected.'} ${s2 ? 'R4 is bypassed.' : 'R4 carries the total current.'}`}
      >
        <path d="M146 197H111l-5 -6 -10 12 -10 -12 -10 12 -10 -12 -5 6H22V37H55l5 -6 10 12 10 -12 10 12 10 -12 5 6H124M152 37H221M221 197H158M146 182V212M158 189V205" />
        <circle cx="138" cy="37" r="14" />
        <text x="138" y="42">
          A
        </text>
        <text x="80" y="19">
          R₁ 6 Ω
        </text>
        <text x="85" y="224">
          R₃ 2 Ω
        </text>
        <text x="151" y="230">
          12 V
        </text>
        <text x="133" y="183">
          +
        </text>
        <text x="170" y="183">
          −
        </text>
        <g {...(s1 ? {} : passive)}>
          <path d="M22 107H55l5 -6 10 12 10 -12 10 12 10 -12 5 6H170V91M170 57V37" />
          <path d={s1 ? 'M170 91V57' : 'M170 91L151 60'} />
        </g>
        <g {...(s2 ? {} : passive)}>
          <path d="M221 37V88M221 126V197" />
          <path d={s2 ? 'M221 126V88' : 'M221 126L202 92'} />
        </g>
        <g {...(s2 ? passive : {})}>
          <path d="M221 37H293V87l-6 5 12 10 -12 10 12 10 -12 10 6 5V197H221" />
        </g>
        <text x="79" y="90">
          R₂ 3 Ω
        </text>
        <text x="265" y="110">
          R₄
        </text>
        <text x="265" y="128">
          4 Ω
        </text>
        <text x="136" y="79">
          S₁
        </text>
        <text x="237" y="81">
          S₂
        </text>
        {[
          [170, 57],
          [170, 91],
          [221, 88],
          [221, 126],
          [22, 107],
          [170, 37],
          [221, 37],
          [221, 197],
        ].map(([x, y]) => (
          <circle key={x + '-' + y} cx={x} cy={y} r="2.7" fill="currentColor" stroke="none" />
        ))}
      </svg>
      <div className="mhbar print-hide">
        <button type="button" aria-pressed={s1} onClick={() => set([!s1, s2])}>
          S₁ {status(s1)}
        </button>
        <button type="button" aria-pressed={s2} onClick={() => set([s1, !s2])}>
          S₂ {status(s2)}
        </button>
        <button type="button" onClick={() => set(start)}>
          Reset
        </button>
      </div>
      <output aria-live="polite">
        S₁ {status(s1)}, S₂ {status(s2)}
        <br />
        Total resistance {resistance} Ω<br /> Supply current {current} A · Meter {meter} A<br />
        {s1 ? 'R₁ and R₂ share current.' : 'No current through R₂.'}{' '}
        {s2 ? 'R₄ is bypassed.' : 'R₄ carries the total current.'}
      </output>
    </figure>
  )
}
