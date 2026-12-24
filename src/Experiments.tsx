import { useState } from 'react'
const demos: Record<string, [string, number, number, number]> = {
  'mh-sets': ['Members in both clubs', 1, 15, 6],
  'mh-progression': ['Row number', 1, 12, 9],
  'mh-shredhi': ['रांग क्रमांक', 1, 10, 8],
  'mh-gravity': ['Distance from centre in planet radii', 1, 6, 2],
  'mh-torque': ['Angle to the handle in degrees', 0, 180, 30],
  'mh-motion': ['Time in seconds', 0, 4, 2],
  'mh-quadratic': ['Constant c in x² − 4x + c', 0, 8, 2],
  'mh-density': ['Residents per square kilometre', 1, 12, 7],
}
export const hasDemo = (id: string) => Object.hasOwn(demos, id)
export function Experiment({ id }: { id: string }) {
  const [label, min, max, initial] = demos[id]
  const [n, set] = useState(initial)
  let drawing, answer
  if (id === 'mh-sets') {
    answer = 'Drawing only ' + (18 - n) + ' · Singing only ' + (15 - n) + ' · Neither ' + (n - 1)
    drawing = (
      <>
        <rect x="5" y="5" width="350" height="185" rx="10" fill="none" stroke="currentColor" />
        {[137, 223].map((x) => (
          <circle
            key={x}
            cx={x}
            cy="98"
            r="78"
            fill="var(--action)"
            fillOpacity=".14"
            stroke="var(--action)"
          />
        ))}
        <text x="104" y="85">
          Draw
        </text>
        <text x="104" y="111">
          {18 - n}
        </text>
        <text x="180" y="105">
          {n}
        </text>
        <text x="256" y="85">
          Sing
        </text>
        <text x="256" y="111">
          {15 - n}
        </text>
        <text x="326" y="170">
          {n - 1}
        </text>
      </>
    )
  } else if (id === 'mh-progression' || id === 'mh-shredhi') {
    const mr = id === 'mh-shredhi',
      a = mr ? 5 : 12,
      d = mr ? 3 : 2,
      last = a + d * (n - 1)
    answer =
      (mr ? 'रोपे ' : 'Seats in this row ') +
      last +
      (mr ? ' · एकूण ' : ' · Total so far ') +
      (n * (a + last)) / 2
    drawing = Array.from({ length: max }, (_, i) => (
      <g key={i}>
        <rect
          x={13 + i * 28}
          y={169 - (a + i * d) * 4}
          width="22"
          height={(a + i * d) * 4}
          rx="3"
          fill="var(--action)"
          opacity={i < n ? 1 : 0.15}
        />
        <text x={24 + i * 28} y="187">
          {i + 1}
        </text>
        {i + 1 === n && (
          <text x={24 + i * 28} y={162 - last * 4}>
            {last}
          </text>
        )}
      </g>
    ))
  } else if (id === 'mh-gravity') {
    answer = 'Weight = ' + Number((80 / (n * n)).toFixed(2)) + ' N · distance ' + n + 'R'
    drawing = (
      <>
        <circle cx="54" cy="98" r="44" fill="var(--tint)" stroke="var(--action)" strokeWidth={2} />
        <circle cx="54" cy="98" r="4" />
        <path d={'M54 98h' + 44 * n} stroke="currentColor" strokeDasharray="5 4" />
        <circle cx={54 + n * 44} cy="98" r="7" fill="var(--action)" />
        <text x={54 + n * 22} y="79">
          {n}R
        </text>
      </>
    )
  } else if (id === 'mh-torque') {
    const r = (n * Math.PI) / 180,
      x = 185 + 90 * Math.cos(r),
      y = 135 - 90 * Math.sin(r)
    answer = 'Torque = ' + Number((4 * Math.sin(r)).toFixed(2)) + ' N m'
    drawing = (
      <>
        <path d="M35 135H185" stroke="currentColor" strokeWidth="9" />
        <circle cx="35" cy="135" r="10" />
        <path
          d={'M185 135L' + x + ' ' + y + 'V135'}
          stroke="var(--action)"
          fill="none"
          strokeWidth="3"
        />
        <circle cx={x} cy={y} r="6" fill="var(--action)" />
        <text x={x} y={y - 16}>
          10 N
        </text>
        <text x="108" y="163">
          0.4 m
        </text>
      </>
    )
  } else if (id === 'mh-motion') {
    const x = 42 + (8 * n - 2 * n * n) * 33,
      v = 8 - 4 * n
    answer = 'Position ' + (8 * n - 2 * n * n) + ' m · velocity ' + v + ' m/s'
    drawing = (
      <>
        <path d="M42 130H306" stroke="currentColor" />
        <rect x={x - 17} y="95" height="25" width="34" rx="3" fill="var(--action)" />
        <circle cx={x - 10} cy="124" r="6" />
        <circle cx={x + 10} cy="124" r="6" />
        <text x="42" y="157">
          0 m
        </text>
        <text x="306" y="157">
          8 m
        </text>
        <text x={x} y="72">
          {v === 0 ? 'Stop' : v > 0 ? 'East →' : '← West'}
        </text>
      </>
    )
  } else if (id === 'mh-density') {
    answer = 4 * n + ' residents in 4 km² · equal density in each square'
    drawing = Array.from({ length: 4 }, (_, i) => (
      <g key={i} transform={'translate(' + (18 + i * 82) + ' 58)'}>
        <rect width="80" height="80" fill="none" stroke="currentColor" />
        {Array.from({ length: n }, (_, k) => (
          <circle
            key={k}
            cx={13 + (k % 4) * 18}
            cy={17 + Math.floor(k / 4) * 22}
            r="5"
            fill="var(--action)"
          />
        ))}
      </g>
    ))
  } else {
    const d = 16 - 4 * n
    answer =
      'Discriminant ' +
      d +
      ' · ' +
      (d > 0 ? 'Two real roots' : d === 0 ? 'Repeated real root' : 'No real roots')
    drawing = (
      <>
        <path d="M10 130H350M90 5V188" stroke="currentColor" />
        <polyline
          points={Array.from({ length: 151 }, (_, i) => {
            const x = i / 25 - 1
            return [90 + 45 * x, 130 - 13 * (x * x - 4 * x + n)].join(',')
          }).join(' ')}
          fill="none"
          strokeWidth="3"
          stroke="var(--action)"
        />
        {d >= 0 &&
          [-1, 1].map((sign) => (
            <circle key={sign} cx={180 + (sign * 45 * Math.sqrt(d)) / 2} cy="130" r="5" />
          ))}
        <text x="331" y="146">
          x
        </text>
      </>
    )
  }
  return (
    <figure id="diagram">
      <h2>{label}</h2>
      <svg role="img" aria-label={answer} viewBox="0 0 360 195" textAnchor="middle" fill="currentColor">
        {drawing}
      </svg>
      <input
        aria-label={label}
        type="range"
        min={min}
        max={max}
        value={n}
        onChange={(e) => set(+e.target.value)}
      />
      <output>
        {n} · {answer}
      </output>
    </figure>
  )
}
