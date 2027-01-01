import CurrentCircuit from './CurrentCircuit'
import SchoolFigures from './SchoolFigures'
import ScienceTwoFigures from './ScienceTwoFigures'
import ScienceFigures from './ScienceFigures'
import type { Exercise } from './mhTypes'

type Distribution = [title: string, labels: string[], values: number[]]
const practice: Record<string, Distribution> = {
  '1': ['Blood donors by age (years)', ['20–25', '25–30', '30–35', '35–40'], [80, 60, 35, 25]],
  '2': [
    'Marks by subject',
    ['English', 'Marathi', 'Science', 'Mathematics', 'Social science', 'Hindi'],
    [50, 70, 80, 90, 60, 50],
  ],
  '3': ['Trees by class', ['5', '6', '7', '8', '9', '10'], [40, 50, 75, 50, 70, 75]],
  '4': [
    'Fruit demand (%)',
    ['Mango', 'Sweet lime', 'Apples', 'Cheeku', 'Oranges'],
    [30, 15, 25, 20, 10],
  ],
}
const miscellaneous: Record<string, Distribution> = {
  '15': [
    'Noise sources (%)',
    ['Construction', 'Traffic', 'Aircraft', 'Industry', 'Trains'],
    [10, 50, 9, 20, 11],
  ],
  '17': [
    'Health survey',
    ['Low haemoglobin', 'Cataract', 'Respiratory disorders', 'Healthy'],
    [50, 10, 25, 95],
  ],
  '18': ['Trees planted', ['Karanj', 'Behada', 'Arjun', 'Bakul', 'Kadunimb'], [20, 28, 24, 22, 26]],
}
const colours = ['#2146aa', '#07736b', '#933874', '#704c1e', '#5542b4', '#32556c']
function point(degrees: number, radius: number) {
  const angle = (degrees * Math.PI) / 180
  return [100 + radius * Math.sin(angle), 100 - radius * Math.cos(angle)]
}
export default function SolutionChart({ item }: { item: Exercise }) {
  if (
    item.book === 'mh-903020456' &&
    item.chapter === 3 &&
    ['7 (a)', '7 (b)', '7 (c)'].includes(item.question)
  )
    return <CurrentCircuit question={item.question} />
  if (item.book === 'mh-1003000270') return <ScienceTwoFigures item={item} />
  if (item.book === 'mh-1003000265') return <ScienceFigures item={item} />
  if (item.book === 'mh-1003000609') return <Geometry item={item} />
  if (item.book !== 'mh-1003000608' || item.chapter !== 6) return <SchoolFigures item={item} />
  const dataset =
    item.exercise === 'Practice Set 6.6'
      ? practice[item.question]
      : item.exercise === 'Miscellaneous Problems - 6'
        ? miscellaneous[item.question]
        : null
  if (!dataset) return null
  const [title, labels, values] = dataset
  const sum = values.reduce((a, b) => a + b, 0)
  const angles = values.map((x) => (360 * x) / sum)
  return (
    <figure className="answer-chart">
      <svg
        viewBox="0 0 200 200"
        role="img"
        aria-label={title + ' pie chart. Numbered sectors are listed alongside.'}
      >
        {angles.map((sweep, i) => {
          const start = angles.slice(0, i).reduce((a, b) => a + b, 0)
          const [x, y] = point(start + sweep / 2, 67)
          return (
            <g key={i}>
              <path
                fill={colours[i]}
                stroke="white"
                d={
                  'M100 100 L' +
                  point(start, 96).join(' ') +
                  ' A96 96 0 ' +
                  Number(sweep > 180) +
                  ' 1 ' +
                  point(start + sweep, 96).join(' ') +
                  ' Z'
                }
              />
              <text
                x={x}
                y={y}
                textAnchor="middle"
                dominantBaseline="central"
                fontWeight="700"
                fontSize="13"
                fill="white"
              >
                {i + 1}
              </text>
            </g>
          )
        })}
      </svg>
      <figcaption>
        <strong>{title}</strong>
        <ol>
          {labels.map((label, i) => (
            <li key={label}>
              {label} · {values[i]} → {Number(angles[i].toFixed(2))}°
            </li>
          ))}
        </ol>
      </figcaption>
    </figure>
  )
}
function Tangents({
  radius,
  distance,
  centre,
  external,
}: {
  radius: number
  distance: number
  centre: string
  external: string
}) {
  // For contact (x,y) relative to the centre, x²+y²=r² and x*d=r².
  const d = 150,
    r = (d * radius) / distance
  const x = (r * r) / d,
    y = Math.sqrt(r * r - x * x)
  return (
    <figure className="answer-geometry">
      <svg
        role="img"
        aria-label={
          'Tangents from ' +
          external +
          ' touch the original circle where it crosses the auxiliary circle.'
        }
        viewBox="-125 -124 305 248"
        stroke="currentColor"
        fill="none"
        strokeWidth={1.7}
      >
        <circle r={r} />
        <circle cx={d / 2} r={d / 2} strokeDasharray="4 4" />
        <path d={'M0 0 H' + d} />
        {[-1, 1].map((sign) => (
          <g key={sign}>
            <path d={'M0 0 L' + x + ' ' + sign * y} />
            <path d={'M' + x + ' ' + sign * y + ' L' + d + ' 0'} stroke="#4786f5" strokeWidth="3" />
            <circle cx={x} cy={sign * y} r={3} fill="currentColor" />
            <path
              transform={
                'translate(' +
                x +
                ' ' +
                sign * y +
                ') rotate(' +
                (Math.atan2(sign * y, x) * 180) / Math.PI +
                ')'
              }
              d={'M-9 0 v' + -sign * 9 + ' h9'}
            />
          </g>
        ))}
        <g stroke="none" fill="currentColor" fontSize={15} fontWeight="600">
          <text x="-13" y="17">
            {centre}
          </text>
          <text x="155" y="6">
            {external}
          </text>
          <text x="78" y="19">
            M
          </text>
          <text x={x - 5} y={-y - 9}>
            A
          </text>
          <text x={x - 5} y={y + 18}>
            B
          </text>
        </g>
        <circle cx={75} r="3" fill="currentColor" />
      </svg>
      <figcaption>
        The dashed circle has diameter {centre}
        {external}. Each radius meets a tangent at 90°.
      </figcaption>
    </figure>
  )
}
function Roofs({ angle, width, height }: { angle: number; width: number; height: number }) {
  const rise = width * Math.tan((angle * Math.PI) / 180)
  const scale = angle === 30 ? 7 : 5
  const end = width * scale
  const top = -rise * scale
  return (
    <figure className="answer-geometry">
      <svg
        role="img"
        aria-label={
          'The line of sight rises ' +
          angle +
          ' degrees from a roof ' +
          height +
          ' metres high across a street ' +
          width +
          ' metres wide.'
        }
        viewBox={'-61 ' + (top - 23) + ' 225 ' + (height * scale - top + 52)}
        stroke="currentColor"
        fill="none"
        strokeWidth={1.5}
      >
        <path
          d={
            'M-25 0 H0 V' +
            height * scale +
            ' H-25 Z M' +
            end +
            ' ' +
            top +
            ' h25 V' +
            height * scale +
            ' h-25 Z'
          }
        />
        <path d={'M0 0 H' + end} strokeDasharray="4 3" />
        <path d={'M0 0 L' + end + ' ' + top} stroke="#4786f5" strokeWidth={2.5} />
        <path d={'M' + (end - 6) + ' 0 v-6 h6'} />
        <g stroke="none" fill="currentColor" fontSize="11">
          <text x="-58" y={(height * scale) / 2}>
            {height} m
          </text>
          <text x={end / 2 - 13} y="14">
            {width} m
          </text>
          <text x={end + 28} y={top / 2}>
            rise
          </text>
          <text x="26" y="-3">
            {angle}°
          </text>
        </g>
      </svg>
      <figcaption>
        Height of the taller building = {height} m + {width} m × tan {angle}°.
      </figcaption>
    </figure>
  )
}
function Geometry({ item }: { item: Exercise }) {
  const id = item.exercise + ' Q' + item.question
  switch (id) {
    case 'Practice Set 4.2 Q6':
      return <Tangents centre="P" external="Q" radius={3.4} distance={5.5} />
    case 'Practice Set 4.2 Q7':
      return <Tangents centre="O" external="X" radius={4.1} distance={7.3} />
    case 'Problem Set 4 Q2':
      return <Tangents centre="O" external="P" radius={3.5} distance={5.7} />
    case 'Problem Set 4 Q4':
      return <Tangents centre="O" external="R" radius={3.2} distance={6.4} />
    case 'Practice Set 6.2 Q3':
      return <Roofs angle={60} width={12} height={10} />
    case 'Problem Set 6 Q8':
      return <Roofs angle={30} width={15} height={12} />
    default:
      return null
  }
}
