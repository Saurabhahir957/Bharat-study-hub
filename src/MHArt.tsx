import { useState, type ReactNode } from 'react'
import './mhArt.css'

const navy = '#173364',
  blue = '#3766ec',
  gold = '#ffbc36',
  aqua = '#13b6ac',
  purple = '#7856d8',
  coral = '#ed6551'
export function Cover({ subject }: { subject: string }) {
  const maths = (
    <g transform="rotate(-11 50 50)">
      <path fill={blue} d="M18 79V16q0-8 6-2l57 62q5 5-2 5H18Z" />
      <path fill="#96caff" d="M29 69V37l30 32Z" />
      <path d="M18 29h7m-7 12h5m-5 12h7m-7 12h5m8 16v-5m13 5v-5m13 5v-5" stroke="#fff" />
      <g transform="rotate(40 62 49)">
        <path d="M56 14h14v56l-7 15-7-15Z" fill={gold} />
        <path d="M56 24h14v-9q0-5-5-5h-4q-5 0-5 5Z" fill={coral} />
        <path fill="#ffeccc" d="m56 70 7 15 7-15Z" />
        <path d="M61 77h4l-2 8Z" fill={navy} />
        <path stroke="white" d="M60 28v37" />
      </g>
    </g>
  )
  const science = (
    <g transform="rotate(9 50 50)">
      <path d="M40 20h20v24l21 29q8 13-7 13H26q-15 0-7-13l21-29Z" fill="#dcf9ff" />
      <path d="M33 59q8 5 18 0t15 0l12 17q3 6-5 6H27q-8 0-5-6Z" fill={aqua} stroke="none" />
      <rect x="35" y="15" width="30" height="8" rx="4" fill="#7ae3e0" />
      <path d="M46 29v15l-8 11m22-23h-6m6 7h-4" stroke="#4a99ca" />
      <circle cx="66" cy="47" r="5" fill={gold} />
      <circle cx="29" cy="35" r="7" fill={aqua} />
      <circle cx="39" cy="69" r="4" fill="white" stroke="none" />
      <circle cx="53" cy="73" r="2.5" fill="white" stroke="none" />
    </g>
  )
  const geo = (
    <g>
      <path d="M49 76v10m-17 0h34" strokeWidth="6" />
      <g transform="rotate(26 49 43)">
        <path d="M49 6v74M49 6a37 37 0 0 1 0 74" fill="none" strokeWidth="4" />
        <circle cx="49" cy="43" r="31" fill="#69baf9" />
        <path
          d="M27 24q12-11 22-9l-2 7 9 6-6 6-10-3-6 6 6 5 10-4 15 10-10 12-3 8-6-3-2-12-8-3-4-9-6-4Z"
          fill="#51db9d"
          stroke="#188569"
        />
        <path d="M24 33q5-10 13-13" stroke="white" fill="none" />
      </g>
      <rect x="28" y="83" width="42" height="8" rx="4" fill={gold} />
    </g>
  )
  const history = (
    <g>
      <path d="M20 37h60v8H20ZM16 78h68v6H16Zm-3 6h74v6H13Z" fill="#d98242" />
      {[23, 38, 53, 68].map((x) => (
        <g key={x}>
          <path fill="#ffdb8b" d={'M' + x + ' 45h9v33h-9Z'} />
          <path d={'M' + (x + 3) + ' 49v24'} stroke="#fff3cd" />
        </g>
      ))}
      <path d="M10 37 50 12 90 37Z" fill={gold} />
      <circle cx="50" cy="28" r="5.5" fill="#fff1bb" />
    </g>
  )
  const languages = (
    <g transform="rotate(-7 50 50)">
      <path d="M11 30h78v52H11Z" fill={subject === 'English' ? purple : coral} />
      <path d="M15 23q19-5 35 4 16-9 35-4v52q-20-4-35 5-15-9-35-5Z" fill="#fffce4" />
      <path
        d="M50 27v53M24 58l17 1m-17 6 17 1m18-26 18-2m-18 11 18-2m-18 11 18-2m-18 11 18-2"
        stroke="#7d90bc"
      />
      {subject === 'English' ? (
        <path d="m24 49 8-17 8 17m-12-5h8" fill="none" stroke={purple} strokeWidth="4" />
      ) : (
        <path d="m25 40 5 6 11-11" fill="none" stroke={coral} strokeWidth="4" />
      )}
      <path d="M64 21v15l6-5 5 4V20Z" fill={coral} />
    </g>
  )
  return (
    <svg
      width="100"
      height="100"
      viewBox="0 0 100 100"
      aria-hidden="true"
      className="mh-spot"
      stroke={navy}
      strokeWidth="2.5"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <ellipse cx="50" cy="89" rx="34" ry="4" stroke="none" fill={navy} opacity=".13" />
      {subject === 'Mathematics'
        ? maths
        : subject === 'General Science'
          ? science
          : subject === 'Geography'
            ? geo
            : subject === 'History and Civics'
              ? history
              : languages}
      <path d="M81 7v12m-6-6h12M9 50v8m-4-4h8" stroke="#f19613" strokeWidth="3" />
    </svg>
  )
}

const label = (x: number, y: number, value: string) => (
  <text x={x} y={y} textAnchor="middle" fontSize="15" fontWeight="700" stroke="none" fill={navy}>
    {value}
  </text>
)
const round = (n: number) => Number(n.toFixed(2))
function model(key: string, n: number): [string, string, ReactNode] | null {
  // n runs from 1 to 8 in unit steps.
  const bar = (width: number, y: number, fill: string) => (
    <rect x={30} y={y} width={width} height={22} fill={fill} />
  )
  const ang = ((n + 1) * 8 * Math.PI) / 180
  switch (key) {
    case 'm2': {
      const dx = 60 / Math.tan(((36 + n * 6) * Math.PI) / 180)
      return [
        'Angle of crossing',
        `The matching angles are both ${36 + n * 6}°. The adjacent angle is ${144 - n * 6}°.`,
        <>
          <path d="M14 50H306M14 110H306" />
          <path d={`M${160 - dx * 1.2} 152L${160 + dx * 1.2} 8`} />
          {[50, 110].map((y) => (
            <g key={y} transform={`translate(${160 + ((80 - y) * dx) / 60} ${y})`}>
              <path
                d={`M0 0H24A24 24 0 0 0 ${24 * Math.cos(((36 + n * 6) * Math.PI) / 180)} ${-24 * Math.sin(((36 + n * 6) * Math.PI) / 180)}Z`}
                fill={gold}
              />
              {label(51, -7, 36 + n * 6 + '°')}
            </g>
          ))}
        </>,
      ]
    }
    case 'm4': {
      const x = 60 + n * 17
      return [
        'Vertex position',
        'The median always reaches the midpoint M. The vertical altitude meets the base at a right angle.',
        <>
          <path d={`M30 130L${x} 30L290 130Z`} fill="#dceaff" />
          <path strokeDasharray="5 3" stroke={blue} d={`M${x} 30V130h10v-10h-10`} />
          <path stroke="#b54322" d={`M${x} 30L160 130`} />
          <circle cx={(x + 320) / 3} cy={290 / 3} r="4" fill={gold} />
          {label(x, 22, 'Vertex')}
          {label(160, 150, 'M')}
        </>,
      ]
    }
    case 'm5':
    case 'm6': {
      const a = 2 + n,
        b = 12 - a,
        t = a * 11
      return [
        'Split the square',
        `(${a} + ${b})² = ${a * a} + ${2 * a * b} + ${b * b} = 144. Each strip has area ${a * b}.`,
        <g transform="translate(94 14)">
          <rect width="132" height="132" fill="#b2d2ff" />
          <rect width={t} height={t} fill="#ffe299" />
          <rect x={t} y={t} width={132 - t} height={132 - t} fill="#83e3d5" />
          {label(t / 2, t / 2 + 5, 'a²')}
          {label((t + 132) / 2, (t + 132) / 2 + 5, 'b²')}
          {label(t / 2, (t + 132) / 2 + 5, 'ab')}
          {label((t + 132) / 2, t / 2 + 5, 'ab')}
        </g>,
      ]
    }
    case 'm7':
    case 's3': {
      const y = 24 / n
      return [
        key === 'm7' ? 'Number of taps' : 'Contact area',
        key === 'm7'
          ? `${n} identical taps fill the tank in ${round(y)} min. Each pair has a product of 24 tap-minutes before rounding.`
          : `For a fixed force of 24 N, an area of ${n} m² gives about ${round(y)} Pa.`,
        <>
          {label(160, 29, key === 'm7' ? n + ' taps' : n + ' m²')}
          {bar(32 * n, 40, aqua)}
          {label(160, 99, round(y) + (key === 'm7' ? ' min' : ' Pa'))}
          {bar(256 / n, 110, gold)}
        </>,
      ]
    }
    case 'm8': {
      const x = 80 + n * 12
      return [
        'Move a corner',
        'The diagonal makes two triangles. Their angle sums give 180° + 180° = 360°.',
        <>
          <path d={`M36 122L${x} 32L268 58L220 136Z`} fill="#acd9fc" />
          <path d="M36 122L268 58L220 136Z" fill="#ffe397" />
          {label(21, 124, 'A')}
          {label(x, 24, 'B')}
          {label(283, 60, 'C')}
          {label(220, 154, 'D')}
        </>,
      ]
    }
    case 'm9':
    case 'm14': {
      const discount = key === 'm9',
        amount = discount ? 1000 - 50 * n : 1000 * 1.1 ** n
      return [
        discount ? 'Discount' : 'Years',
        discount
          ? `${n * 5}% off ₹1000 saves ₹${n * 50}. You pay ₹${amount}.`
          : `After ${n} year(s) at 10% compounded annually, ₹1000 grows to ₹${amount.toFixed(2)}.`,
        <>
          {label(160, 29, '₹1000')}
          {bar(discount ? 260 : 120, 40, '#b8caff')}
          {label(160, 99, '₹' + amount.toFixed(2))}
          {bar(amount * (discount ? 0.26 : 0.12), 110, aqua)}
        </>,
      ]
    }
    case 'm11': {
      const vals = [3, n, 4],
        avg = (7 + n) / 3
      return [
        'Change the middle value',
        `Mean = (3 + ${n} + 4) ÷ 3 ≈ ${round(avg)}. The dashed line marks the mean.`,
        <>
          {vals.map((v, i) => (
            <g key={i}>
              <rect
                x={44 + 90 * i}
                y={134 - v * 12}
                width="50"
                height={12 * v}
                fill={i === 1 ? gold : '#a8d2ff'}
              />
              {label(69 + i * 90, 126 - v * 12, '' + v)}
            </g>
          ))}
          <path d={`M20 ${134 - 12 * avg}h280`} strokeDasharray="7 3" />
        </>,
      ]
    }
    case 'm13':
      return [
        'Move the copy',
        'Sliding a triangle preserves every side length and angle. These triangles are congruent.',
        <>
          {[0, n * 16].map((x) => (
            <path
              key={x}
              transform={`translate(${x} 0)`}
              d="M30 130L62 30L165 130Z"
              fill={x ? gold : aqua}
              fillOpacity=".58"
            />
          ))}
        </>,
      ]
    case 'm15':
      return [
        'Height',
        `Parallel sides of lengths 12 and 8 give an average length of 10. Height ${n} gives area ${10 * n} square units.`,
        <>
          <path d={`M76 134l28 -${14 * n}h112l28 ${14 * n}Z`} fill="#a7e8d7" />
          <path strokeDasharray="4 3" d={`M104 134v-${14 * n}`} />
          {label(160, 152, '12')}
          {label(160, 128 - 14 * n, '8')}
          {label(116, 138 - 7 * n, '' + n)}
        </>,
      ]
    case 'm3':
    case 'm16': {
      const a = 11 * n
      return [
        'Cube edge',
        `Edge ${n} units. Volume = ${n ** 3} cubic units. Surface area = ${6 * n * n} square units.`,
        <g transform={`translate(${160 - a * 0.75} ${80 - a * 0.25})`}>
          <rect width={a} height={a} fill="#b2ceff" />
          <path d={`M0 0l${a / 2} -${a / 2}h${a}l-${a / 2} ${a / 2}Z`} fill="#ffe098" />
          <path d={`M${a} 0l${a / 2} -${a / 2}v${a}l-${a / 2} ${a / 2}Z`} fill="#74d6d6" />
        </g>,
      ]
    }
    case 'm17': {
      const half = Math.sqrt(100 - n * n)
      return [
        'Distance from centre',
        `Radius 10, distance ${n}. Chord length = 2√(100 − ${n * n}) ≈ ${round(2 * half)}.`,
        <>
          <circle cx="160" cy="80" r="70" fill="#e2ebff" />
          <path d={`M160 80v${7 * n}h${half * 7}Z`} fill="#ffdf98" />
          <path d={`M${160 - half * 7} ${80 + 7 * n}h${14 * half}`} stroke={blue} />
          {label(160, 73, 'O')}
        </>,
      ]
    }
    case 's14':
      return [
        'Temperature',
        `${10 * n} °C × 9/5 + 32 = ${18 * n + 32} °F.`,
        <>
          <rect x="88" y="12" height="120" width="20" rx="10" fill="white" />
          <path stroke={coral} strokeWidth="10" d={`M98 130v-${13 * n}`} />
          <circle cx="98" cy="130" r="15" fill={coral} />
          {label(198, 70, 10 * n + ' °C')}
          {label(198, 101, 18 * n + 32 + ' °F')}
        </>,
      ]
    case 's15':
      return [
        'Vibrations',
        `${n} complete cycles in 0.01 s give ${100 * n} Hz. Higher frequency means higher pitch.`,
        <>
          <path d="M20 80h280" strokeDasharray="4 4" />
          <polyline
            stroke={blue}
            points={Array.from(
              { length: 281 },
              (_, i) => i + 20 + ',' + (80 - 46 * Math.sin((2 * Math.PI * n * i) / 280)),
            ).join(' ')}
          />
          {label(160, 149, '0.01 s')}
        </>,
      ]
    case 's16': {
      const dx = 105 * Math.sin(ang),
        dy = 105 * Math.cos(ang)
      return [
        'Angle to the normal',
        `Incidence and reflection both measure ${8 * (n + 1)}° from the dotted normal.`,
        <>
          <path d="M20 137h280" />
          <path d="M160 137V27" strokeDasharray="4 3" />
          <path d={`M${160 - dx} ${137 - dy}L160 137`} stroke={blue} strokeWidth="3" />
          <path d={`M160 137L${160 + dx} ${137 - dy}`} stroke="#bd4c22" strokeWidth="3" />
          {label(160, 20, 'Normal')}
          {label(160, 155, 'Mirror')}
          {label(52, 26, 'In')}
          {label(268, 26, 'Out')}
        </>,
      ]
    }
    case 'm1': {
      const d = n + 1
      return [
        'Denominator',
        `One of ${d} equal parts is 1/${d} = ${['0.5', '0.333…', '0.25', '0.2', '0.1666…', '0.142857142857…', '0.125', '0.111…'][n - 1]}. The decimal ${[2, 4, 5, 8].includes(d) ? 'terminates' : 'repeats'}.`,
        <>
          {Array.from({ length: d }, (_, i) => (
            <rect
              key={i}
              x={34 + (i * 252) / d}
              y={57}
              width={252 / d}
              height={46}
              fill={i ? '#eaf2ff' : gold}
            />
          ))}
          {label(160, 36, '1 whole')}
          {label(160, 134, '1 / ' + d + ' shaded')}
        </>,
      ]
    }
    case 'm10': {
      return [
        'Value of x',
        `At x = ${n}, x² + 5x + 7 = ${n * n + 5 * n + 7}. The rectangle covers (x + 2)(x + 3) with one square left over.`,
        <>
          <rect x={54} y={26} width={11 * (n + 3)} height={11 * (n + 2)} fill="#a8d2ff" />
          <rect x={223} y={78} height={11} width={11} fill={gold} />
          {label(54 + 5.5 * (n + 3), 18, '' + (n + 3))}
          {label(32, 31 + 5.5 * (n + 2), '' + (n + 2))}
          {label(228, 112, 'Remainder 1')}
        </>,
      ]
    }
    case 'm12': {
      return [
        'Trial value for x',
        `Try to balance 2x + 2 = 12. At x = ${n}, the left side is ${2 * n + 2}. ${n === 5 ? 'Both sides are equal.' : n < 5 ? 'Try increasing x.' : 'Try decreasing x.'}`,
        <>
          {label(160, 26, '2x + 2 = ' + (n * 2 + 2))}
          {bar(14 * n, 40, gold)}
          <rect x={30 + 14 * n} y={40} width={14 * n} height={22} fill={gold} />
          <rect x={30 + 28 * n} y={40} width={28} height={22} fill="#a7dafa" />
          {label(160, 99, '12')}
          {bar(168, 110, aqua)}
        </>,
      ]
    }
    case 's4':
      return [
        'Time in seconds',
        `If 24 C passes in ${n} seconds, the average current is about ${round(24 / n)} A.`,
        <>
          {bar(256 / n, 70, gold)}
          {label(160, 37, 'Average current')}
          {label(160, 132, round(24 / n) + ' A')}
        </>,
      ]
    case 's5': {
      const inner = Math.min(n, 2)
      return [
        'Atomic number',
        `A neutral atom of ${['hydrogen', 'helium', 'lithium', 'beryllium', 'boron', 'carbon', 'nitrogen', 'oxygen'][n - 1]} has ${n} proton(s) and ${n} electron(s). Each dot represents one electron in a simplified shell model.`,
        <>
          <circle cx={160} cy={80} r={38} fill="#ebf3ff" />
          {n > 2 && <circle cx={160} cy={80} r={68} />}
          <circle cx={160} cy={80} r={17} fill={gold} />
          {label(160, 85, '+' + n)}
          {Array.from({ length: n }, (_, i) => {
            const r = i < 2 ? 38 : 68
            const angle = 2 * Math.PI * (i < 2 ? i / inner : (i - 2) / (n - 2))
            return (
              <circle
                key={i}
                cx={160 + r * Math.cos(angle)}
                cy={80 + r * Math.sin(angle)}
                r={6}
                fill={aqua}
              />
            )
          })}
        </>,
      ]
    }
    case 's6':
    case 's13':
      return [
        'Water molecules',
        `${n} water molecule(s) contain ${n * 2} hydrogen and ${n} oxygen atoms. Change the count of molecules and the 2 to 1 ratio stays fixed.`,
        <>
          {Array.from({ length: n }, (_, i) => (
            <g key={i} transform={`translate(${51 + (i % 4) * 72} ${42 + Math.floor(i / 4) * 68})`}>
              <circle r="16" fill="#ff9b84" />
              {label(0, 5, 'O')}
              {[-19, 19].map((x) => (
                <g key={x}>
                  <circle cx={x} cy="16" r="11" fill="#b3e6fe" />
                  {label(x, 21, 'H')}
                </g>
              ))}
            </g>
          ))}
        </>,
      ]
    case 's12': {
      const ph = [1, 2, 3, 7, 10, 11, 12, 13][n - 1],
        red = '#ff9b9b',
        azure = '#9acaff'
      return [
        'Sample pH',
        `At 25 °C a solution of pH ${ph} is ${ph === 7 ? 'neutral, so neither strip changes colour' : ph < 7 ? 'acidic, so blue litmus turns red' : 'basic, so red litmus turns blue'}.`,
        <>
          {label(160, 25, 'pH ' + ph)}
          {label(82, 58, 'Red litmus')}
          {label(238, 58, 'Blue litmus')}
          {[red, azure].map((fill, i) => (
            <g key={i} transform={'translate(' + (36 + i * 156) + ' 78)'}>
              <rect width="92" height="50" fill={fill} />
              <rect x="46" width="46" height="50" fill={ph < 7 ? red : ph > 7 ? azure : fill} />
              {label(46, 148 - 78, 'Before → after')}
            </g>
          ))}
        </>,
      ]
    }
    case 's18': {
      const start = n * 1000
      return [
        'Energy in plants',
        `Illustrative transfer of one tenth at each step. If plants store ${start} kJ, grasshoppers gain ${start / 10} kJ and frogs gain ${start / 100} kJ. Real transfer rates vary.`,
        <>
          {['Plants', 'Grasshoppers', 'Frogs'].map((name, i) => (
            <g key={name}>
              {label(85, 35 + i * 49, name)}
              {label(232, 35 + i * 49, start / 10 ** i + ' kJ')}
              {i !== 2 && label(85, 59 + i * 49, '↓')}
            </g>
          ))}
        </>,
      ]
    }
    case 's11': {
      const names = [
        'Right atrium',
        'Right ventricle',
        'Pulmonary artery',
        'Lungs',
        'Left atrium',
        'Left ventricle',
        'Aorta',
        'Body tissues',
      ]
      return [
        'Circulation step',
        `Step ${n} of 8. From ${names[n - 1].toLowerCase()} toward ${names[n % 8].toLowerCase()}. ${n === 4 ? 'Blood picks up oxygen in the lungs.' : n === 8 ? 'Blood delivers oxygen and returns to the right atrium through veins.' : n < 4 ? 'This blood is relatively low in oxygen.' : 'This blood is rich in oxygen.'}`,
        <>
          <path d="M62 79h196m-10-10 10 10-10 10" strokeWidth="3" />
          <circle fill={n < 5 ? '#bad7ff' : '#ffbbb7'} r="25" cx="56" cy="79" />
          <circle fill={n < 4 || n === 8 ? '#bad7ff' : '#ffbbb7'} r="25" cx="264" cy="79" />
          {label(56, 84, '' + n)}
          {label(264, 84, '' + ((n % 8) + 1))}
          {label(97, 35, names[n - 1])}
          {label(224, 135, names[n % 8])}
        </>,
      ]
    }
    case 's19': {
      const stages = [
        'Gas and dust',
        'Protostar',
        'Main sequence',
        'Red giant',
        'Outer layers shed',
        'White dwarf',
        'Cooler white dwarf',
        'Further cooling',
      ]
      const radii = [62, 40, 25, 65, 48, 12, 12, 12]
      return [
        'Sun-like star stage',
        `Illustrative sequence, sizes and times not to scale. ${['Gravity pulls together gas and dust.', 'The collapsing cloud heats up.', 'Hydrogen fusion powers the star.', 'The outer layers expand as the core runs low on hydrogen.', 'Expelled gas surrounds the hot core.', 'A dense stellar remnant remains.', 'Stored heat escapes.', 'The remnant gradually fades over billions of years.'][n - 1]}`,
        <>
          <circle
            cx="89"
            cy="80"
            r={radii[n - 1]}
            strokeDasharray={n === 1 || n === 5 ? '5 6' : undefined}
            fill={['#dad6e9', gold, '#ffdc69', coral, '#bdedfa', '#fff', '#d3e0ff', '#a2b5dc'][n - 1]}
          />
          {n === 5 && <circle cx="89" cy="80" r="10" fill="white" />}
          {label(233, 86, stages[n - 1])}
        </>,
      ]
    }
    case 'g1': {
      const lon = 15 * n
      return [
        'Longitude east of Greenwich',
        'When local mean time at Greenwich is 08:00, it is ' +
          String(8 + n).padStart(2, '0') +
          ':00 at ' +
          lon +
          '° E. Each 15° east adds one hour.',
        <>
          {label(160, 24, 'Local mean solar time')}
          <line x1="32" x2="288" y1="80" y2="80" />
          {Array.from({ length: 9 }, (_, i) => (
            <circle key={i} cx={32 + i * 32} cy="80" r={i === n ? 8 : 4} fill={i === n ? gold : blue} />
          ))}
          {label(32, 110, '0°')}
          {label(Math.min(279, 32 + n * 32), 56, lon + '° E')}
          {label(160, 142, '08:00 → ' + String(8 + n).padStart(2, '0') + ':00')}
        </>,
      ]
    }
    case 'g7':
      return [
        'People in four square kilometres',
        n * 100 +
          ' residents across 4 km² give an average of ' +
          n * 25 +
          ' people per km². Each dot represents 100 people. Distribution may be uneven.',
        <>
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={40 + 60 * i} y={40} width="60" height="60" fill="#dfedff" />
          ))}
          {Array.from({ length: n }, (_, i) => (
            <circle key={i} cx={60 + 60 * (i % 4)} cy={i > 3 ? 81 : 58} r={7} fill={blue} />
          ))}
          {label(160, 130, n * 100 + ' ÷ 4 = ' + n * 25 + ' per km²')}
        </>,
      ]
    case 'g9':
      return [
        'Map distance in centimetres',
        'At scale 1 to 50,000 each map centimetre equals 500 m. ' +
          n +
          ' cm on the map represents ' +
          n / 2 +
          ' km on the ground.',
        <>
          {label(160, 25, 'Scale 1 ∶ 50,000')}
          <rect x="32" y="50" width={32 * n} height="28" fill={aqua} />
          {Array.from({ length: 9 }, (_, i) => (
            <g key={i}>
              <path d={'M' + (32 + i * 32) + ' 78v10'} />
              {label(32 + i * 32, 108, String(i))}
            </g>
          ))}
          {label(160, 143, n + ' cm → ' + n / 2 + ' km')}
        </>,
      ]
    default:
      return null
  }
}
export function Diagram({ book, chapter }: { book: string; chapter: number }) {
  const [n, change] = useState(4)
  const info = model(
    (book === 'mh8-math' ? 'm' : book === 'mh8-science' ? 's' : book === 'mh8-geo' ? 'g' : '') + chapter,
    n,
  )
  if (!info) return null
  const [title, description, content] = info
  return (
    <figure className="mh-interact">
      <svg
        viewBox="0 0 320 160"
        role="img"
        aria-label={description}
        stroke={navy}
        fill="none"
        strokeWidth="2"
        strokeLinejoin="round"
      >
        {content}
      </svg>
      <label>
        {title}
        <input
          type="range"
          min={1}
          max={8}
          step={1}
          value={n}
          onChange={(e) => change(+e.target.value)}
          aria-valuetext={description}
        />
      </label>
      <figcaption aria-live="polite">{description}</figcaption>
    </figure>
  )
}
