import { useState, type ReactNode } from 'react'
import type { Note } from './mhTypes'
import './mhArt.css'

const cards: Record<string, [string, string][]> = {
  'mh-1003000608': [
    [
      'Do x + y = 5 and 2x + 2y = 10 have exactly one solution?',
      'No. Dividing the second equation by 2 gives the first. Every point on that line satisfies both.',
    ],
    [
      'How many real roots does x² + 4x + 5 = 0 have?',
      'None. The discriminant is 16 − 20 = −4. Equivalently, (x + 2)² would have to be −1.',
    ],
    [
      'What is the tenth term of 11, 8, 5, …?',
      'There are nine jumps of −3 from the first term. So 11 − 27 = −16.',
    ],
    [
      'A bill is ₹1,180 including 18% GST. What was the taxable value?',
      '₹1,000. The total is 118% of the taxable value, so divide ₹1,180 by 1.18.',
    ],
    [
      'If rain has probability 0.35, what is the probability of no rain in the same period?',
      '0.65. The two events are mutually exclusive and together cover every outcome.',
    ],
    [
      'The values 2 and 8 have frequencies 3 and 1. Why is the mean below 5?',
      'The smaller value occurs more often. The weighted mean is (3 × 2 + 1 × 8) ÷ 4 = 3.5.',
    ],
  ],
  'mh-1003000609': [
    [
      'Similar triangles have areas in the ratio 9 to 25. What is the ratio of corresponding sides?',
      '3 to 5. Area scales as the square of length, so take the positive square root of each part.',
    ],
    [
      'Do sides 7, 24 and 25 form a right triangle?',
      'Yes. The two smaller squares sum to 49 + 576 = 625 = 25². Use the converse of Pythagoras’ theorem.',
    ],
    [
      'A tangent from P touches a circle at A. If OP is 13 cm and radius OA is 5 cm, find PA.',
      'The radius and tangent meet at 90°. Therefore PA = √(169 − 25) = 12 cm.',
    ],
    [
      'Why use a parallel line to construct a triangle at three fifths of the original scale?',
      'Parallel lines preserve corresponding angles. AA similarity then transfers the chosen ratio 3/5 to every corresponding side.',
    ],
    [
      'What is the midpoint of (−4, 7) and (6, −1)?',
      'Average each coordinate separately. The result is (1, 3).',
    ],
    [
      'On level ground the angle of elevation to a roof is 45°. How far above eye level is the roof if the horizontal distance is 8 m?',
      '8 m. The rise divided by 8 equals tan 45° = 1. Add eye height only to find height above ground.',
    ],
    [
      'A cylinder and a cone have equal base radii and equal heights. How many cone volumes fill the cylinder?',
      'Three. The cylinder holds πr²h and the cone holds one third of that volume.',
    ],
  ],
}

function Model({ id }: { id: string }) {
  const [n, set] = useState(3)
  let label: string, caption: string, graph: ReactNode
  switch (id) {
    case 'mh-1003000608:3':
      label = 'Number of terms'
      caption =
        'Each bar grows by 2. Term ' +
        n +
        ' is ' +
        (2 * n + 1) +
        '. The sum of the first ' +
        n +
        ' terms is ' +
        n * (n + 2) +
        '.'
      graph = Array.from({ length: n }, (_, i) => (
        <g key={i}>
          <rect
            x={17 + 49 * i}
            width="40"
            y={130 - (3 + 2 * i) * 8}
            height={(3 + 2 * i) * 8}
            fill={i === n - 1 ? '#6734ba' : '#175fcc'}
          />
          <text x={37 + 49 * i} y="151">
            {3 + 2 * i}
          </text>
        </g>
      ))
      break
    case 'mh-1003000608:5':
      label = 'Largest winning roll'
      caption =
        'Roll a fair six-sided die. ' +
        n +
        ' of the six faces show at most ' +
        n +
        ', so the probability of winning is ' +
        n +
        '/6.'
      graph = Array.from({ length: 6 }, (_, i) => (
        <g key={i}>
          <rect
            x={12 + 50 * i}
            y={44}
            width="46"
            height="46"
            rx="9"
            fill={i < n ? '#c8e5ff' : '#fff'}
            stroke="#234068"
          />
          <text x={35 + i * 50} y="74">
            {i + 1}
          </text>
          {i < n && (
            <text x={35 + i * 50} y="116">
              ✓
            </text>
          )}
        </g>
      ))
      break
    case 'mh-1003000609:2':
      label = 'Vertical leg'
      caption =
        'The base is 4 and the height is ' +
        n +
        '. The sloping side has length √(16 + ' +
        n * n +
        ') ≈ ' +
        Math.hypot(4, n).toFixed(2) +
        '.'
      graph = (
        <>
          <path d={'M110 130 h72 v-' + 18 * n + ' Z'} fill="#e5f2ff" stroke="#175fcc" strokeWidth="2" />
          <path d="M172 130 v-10 h10" fill="none" stroke="#175fcc" />
          <text x="146" y="151">
            4
          </text>
          <text x="203" y={135 - 9 * n}>
            {n}
          </text>
          <text x="123" y={122 - 9 * n}>
            c
          </text>
        </>
      )
      break
    case 'mh-1003000609:1':
      label = 'Scale factor'
      caption =
        'Multiply both perpendicular sides by ' +
        n +
        '. The triangle with base 3 and height 2 has area 3. The enlarged area is 3 × ' +
        n +
        '² = ' +
        3 * n * n +
        ' square units.'
      graph = (
        <>
          {[1, n].map((scale, i) => (
            <path
              key={i}
              d={'M' + (i ? 93 : 22) + ' 140 h' + 33 * scale + ' v-' + 22 * scale + ' Z'}
              stroke="#234068"
              fill={i ? '#e5dcff' : '#bddfff'}
              strokeWidth="2"
            />
          ))}
        </>
      )
      break
    default:
      return null
  }
  return (
    <figure className="mh-interact">
      <svg
        viewBox="0 0 320 160"
        role="img"
        aria-label={caption}
        fill="#102349"
        textAnchor="middle"
        fontSize="18"
      >
        {graph}
      </svg>
      <label>
        {label} · {n}
        <input
          type="range"
          min="1"
          max="6"
          value={n}
          onChange={(event) => set(event.currentTarget.valueAsNumber)}
        />
      </label>
      <figcaption aria-live="polite">{caption}</figcaption>
    </figure>
  )
}

export default function SSCVisual({ note }: { note: Note }) {
  const card = cards[note.book]?.[note.chapter - 1]
  if (!card) return null
  const id = note.book + ':' + note.chapter
  return (
    <div key={id}>
      <Model id={id} />
      <details className="mhsolution">
        <summary>
          Recall card · Show or hide answer<span>{card[0]}</span>
        </summary>
        <div className="mhbox good">
          <strong>Answer</strong>
          {card[1]}
        </div>
      </details>
    </div>
  )
}
