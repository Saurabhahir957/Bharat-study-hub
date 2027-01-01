import type { Exercise } from './mhTypes'

const flows: Record<string, string[]> = {
  'mh-403000541:A (4)': [
    'Butterfly life cycle. The larva is the feeding stage.',
    'Egg',
    'Larva (caterpillar)',
    'Pupa (chrysalis)',
    'Adult butterfly',
  ],
  'mh-603020012:7 (a)': [
    'Soil forms slowly. Organisms and weathering both contribute.',
    'Parent rock',
    'Weathering breaks rock',
    'Small mineral particles',
    'Humus mixes with minerals',
    'Soil with air and water',
  ],
  'mh-703020012:5 (b)': [
    'One way a desert plant conserves water. A cactus also uses its green stem for photosynthesis.',
    'Very little rainfall',
    'Cactus leaves reduced to spines',
    'Less exposed leaf area',
    'Less water lost through leaves',
  ],
}
export default function SchoolFigures({ item }: { item: Exercise }) {
  const key = item.book + ':' + item.question
  if (
    item.chapter !== 1 &&
    !(item.book === 'mh-103030004' && item.chapter === 43) &&
    !(item.book === 'mh-203030004' && item.chapter === 33)
  )
    return null
  let caption = '',
    drawing
  if (flows[key]) {
    const [message, ...rows] = flows[key]
    caption = message
    drawing = rows.map((r, i) => (
      <g key={r} transform={'translate(0 ' + (7 + i * 43 + (5 - rows.length) * 19) + ')'}>
        <rect x="30" width="260" height="28" rx="8" fill={i % 2 ? '#5396e622' : '#44b78126'} />
        <text x="160" y="19">
          {r}
        </text>
        {i < rows.length - 1 && <path d="M160 29v12l-4-4m4 4l4-4" />}
      </g>
    ))
  } else if (key === 'mh-103030004:Size and weight') {
    caption =
      'A small stone can weigh more than a large empty bag. The heavier side of the balance goes down.'
    drawing = (
      <>
        <path d="M35 40L285 80M160 60L125 192H195ZM36 40L6 120H66ZM284 80L254 160H314Z" />
        <path d="M12 119V72H60V119Z" fill="#f0b34866" />
        <path d="M23 72Q35 42 49 72" />
        <ellipse cx="284" cy="150" rx="16" ry="9" fill="#6e90c8" />
        <text x="54" y="145">
          Empty bag
        </text>
        <text x="269" y="187">
          Stone
        </text>
      </>
    )
  } else if (key === 'mh-203030004:Estimate and check') {
    caption = 'Example only. Guess three cupfuls, then count four. The same cup is used throughout.'
    drawing = ['Guess', 'Count'].map((name, i) => (
      <g key={name} transform={'translate(0 ' + (i * 88 + 40) + ')'}>
        <text x="40" y="28">
          {name}
        </text>
        {Array.from({ length: 3 + i }, (_, j) => (
          <path
            key={j}
            transform={'translate(' + (82 + j * 58) + ' 0)'}
            d="M0 0H42L36 46H6Z"
            fill="#5196db55"
          />
        ))}
      </g>
    ))
  } else if (key === 'mh-303000555:B') {
    caption = 'Orb web. Spokes meet in the centre. The curved thread winds between them.'
    const path = Array.from({ length: 301 }, (_, i) => {
      const a = (i * Math.PI) / 25,
        r = i * 0.27
      return (i ? 'L' : 'M') + (130 + r * Math.cos(a)) + ' ' + (110 + r * Math.sin(a))
    }).join(' ')
    drawing = (
      <>
        {Array.from({ length: 6 }, (_, i) => (
          <path key={i} d="M36 110H224" transform={'rotate(' + i * 30 + ' 130 110)'} />
        ))}
        <path d={path} stroke="#498deb" strokeWidth="2" />
        <path d="M196 72L243 42M199 150L242 171" />
        <text x="272" y="43">
          Spiral
        </text>
        <text x="273" y="180">
          Spoke
        </text>
      </>
    )
  } else if (key === 'mh-503000541:3') {
    caption =
      'The planets in order from the Sun. The numbers show order only. Sizes and distances are not to scale.'
    drawing = ['Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'].map(
      (name, i) => {
        const x = 23 + 160 * Math.floor(i / 4),
          y = 27 + (i % 4) * 53
        return (
          <g key={name}>
            <circle
              cx={x}
              cy={y}
              r={i < 4 ? 9 : 14}
              fill={
                ['#999', '#d89c43', '#438cdc', '#c25036', '#d59561', '#ceaf53', '#47b2ab', '#326cc5'][i]
              }
            />
            {i === 5 && <ellipse cx={x} cy={y} rx="21" ry="5" />}
            <text x={x + 77} y={y + 5}>
              {i + 1}. {name}
            </text>
          </g>
        )
      },
    )
  } else if (key === 'mh8-science:7 (a)') {
    caption = 'Four bacterial forms, drawn schematically. Shape alone cannot identify a species.'
    drawing = (
      <>
        <circle cx="80" cy="49" r="19" fill="#488bea33" />
        <rect x="205" y="34" width="70" height="30" rx="15" fill="#488bea33" />
        <path
          d="M58 139Q108 127 88 172M200 155Q211 118 222 155T244 155T266 155T288 155"
          stroke="#498deb"
          strokeWidth="9"
        />
        <text x="80" y="93">
          Coccus
        </text>
        <text x="240" y="93">
          Bacillus
        </text>
        <text x="80" y="204">
          Vibrio
        </text>
        <text x="240" y="204">
          Spirillum
        </text>
      </>
    )
  } else if (key === 'mh-1203030414:11') {
    caption =
      'Simplified energy bands. The gap is small in a semiconductor and large in an insulator. A metal can have overlapping bands or a partially filled band.'
    drawing = ['Metal', 'Semiconductor', 'Insulator'].map((name, i) => (
      <g key={name} transform={'translate(' + (i * 104 + 12) + ' 0)'}>
        <rect y={100 - [0, 36, 86][i]} width="88" height="48" fill="#4092ed36" />
        <rect y="132" width="88" height="48" fill="#e09f403a" />
        <text x="44" y="205" style={{ fontSize: 11 }}>
          {name}
        </text>
      </g>
    ))
  } else return null
  return (
    <figure className="science-figure">
      <svg
        role="img"
        aria-label={caption}
        viewBox="0 0 320 220"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {drawing}
      </svg>
      <figcaption>{caption}</figcaption>
    </figure>
  )
}
