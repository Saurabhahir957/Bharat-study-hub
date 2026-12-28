import type { Exercise } from './mhTypes'
import type { ReactNode } from 'react'

function Figure({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <figure className="science-figure">
      <svg
        role="img"
        aria-label={caption}
        viewBox="0 0 320 210"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {children}
      </svg>
      <figcaption>{caption}</figcaption>
    </figure>
  )
}
function Machine({ motor, ac }: { motor: boolean; ac: boolean }) {
  return (
    <Figure
      caption={
        motor
          ? 'Motor: current through a coil in a magnetic field produces rotation.'
          : ac
            ? 'AC generator: each slip ring stays connected to one coil end.'
            : 'DC generator: the split ring swaps brush connections every half turn.'
      }
    >
      <rect x="14" y="36" width="40" height="70" rx="5" fill="#d852521f" />
      <rect x="266" y="36" width="40" height="70" rx="5" fill="#3766ec26" />
      <text x="34" y="76">
        N
      </text>
      <text x="286" y="76">
        S
      </text>
      {[45, 70, 95].map((y) => (
        <path key={y} d={`M60 ${y} h200 l-6 -4 m6 4 l-6 4`} opacity=".45" />
      ))}
      <path d="M160 18V151" strokeDasharray="4 4" />
      <path
        stroke="#cd7819"
        strokeWidth="3"
        d={ac ? 'M145 137V111H94V30H226V111H184V153L160 153' : 'M145 137V111H94V30H226V111H175V137'}
      />
      <text x="160" y="14">
        Rotating coil
      </text>
      {ac ? (
        <g>
          <path d="M145 137q0 9 15 9t15 -9t-15 -9t-15 9M145 162q0 9 15 9t15 -9t-15 -9t-15 9" />
          <path d="M125 137H145M175 162H195" strokeWidth="6" />
          <path d="M125 137H83V187H140M195 162H237V187H180" />
          <text x="70" y="126">
            Brush
          </text>
          <text x="246" y="148">
            Slip rings
          </text>
        </g>
      ) : (
        <g>
          <path d="M156 128a17 17 0 0 0 0 33M164 128a17 17 0 0 1 0 33" strokeWidth="5" />
          <path d="M121 145H140M180 145H199" strokeWidth="6" />
          <path d="M121 145H83V187H140M199 145H237V187H180" />
          <text x="63" y="135">
            Brush
          </text>
          <text x="242" y="135">
            Split ring
          </text>
        </g>
      )}
      {motor ? (
        <>
          <path d="M140 187H154M154 174V200M166 181V193M166 187H180" />
          <text x="137" y="179">
            +
          </text>
          <text x="184" y="179">
            −
          </text>
        </>
      ) : (
        <>
          <rect x="140" y="174" width="40" height="26" rx="4" />
          <text x="160" y="192">
            Load
          </text>
        </>
      )}
    </Figure>
  )
}
export default function ScienceFigures({ item }: { item: Exercise }) {
  switch (item.chapter + ':' + item.question) {
    case '4:2 (a)':
      return <Machine motor ac={false} />
    case '4:2 (b)':
      return <Machine motor={false} ac />
    case '4:5':
      return <Machine motor={false} ac={false} />
    case '4:9':
      return (
        <Figure caption="A solenoid and a bar magnet both have two poles. The field runs from N to S outside and returns through the interior.">
          {[0, 100].map((y) => (
            <g key={y} transform={`translate(0 ${y})`}>
              <path
                d="M65 51C10 51 38 4 160 4S310 51 255 51M65 51C10 51 38 96 160 96S310 51 255 51"
                stroke="#4786f5"
              />
              <path d="M154 0l6 4-6 4M154 92l6 4-6 4M165 46l-8 5 8 5M79 51H240" />
              <text x="64" y="55">
                N
              </text>
              <text x="256" y="55">
                S
              </text>
              {y === 0 ? (
                Array.from({ length: 14 }, (_, i) => (
                  <ellipse key={i} cx={82 + i * 12} cy="51" rx="8" ry="23" stroke="#bd781e" />
                ))
              ) : (
                <rect x="80" y="30" width="160" height="42" />
              )}
              <text x="160" y="24">
                {y === 0 ? 'Solenoid' : 'Bar magnet'}
              </text>
            </g>
          ))}
        </Figure>
      )
    case '5:2':
      return (
        <Figure caption="For a fixed mass of water, minimum volume at 4 °C means maximum density. Schematic, not to scale.">
          <path d="M49 20V164H300" />
          <text transform="translate(22 90) rotate(-90)">Volume</text>
          <path d="M49 70Q95 143 139 143T290 30" stroke="#3980db" strokeWidth="3" />
          <path d="M139 143V164" strokeDasharray="4 3" />
          <circle cx="139" cy="143" r="3" fill="currentColor" />
          <text x="49" y="181">
            0
          </text>
          <text x="139" y="181">
            4
          </text>
          <text x="165" y="201">
            Temperature (°C)
          </text>
          <text x="139" y="110">
            Minimum
          </text>
        </Figure>
      )
    case '5:5':
      return (
        <Figure caption="At normal atmospheric pressure, energy added during melting and boiling changes phase while temperature stays constant.">
          <path d="M55 16V177H300" />
          <path d="M55 148H120L220 52H295" stroke="#3980db" strokeWidth="3" />
          <text x="26" y="153">
            0 °C
          </text>
          <text x="26" y="56">
            100 °C
          </text>
          <text x="99" y="135">
            Melting
          </text>
          <text x="253" y="39">
            Boiling
          </text>
          <text transform="translate(159 91) rotate(-44)">Water</text>
          <text x="177" y="199">
            Heating time
          </text>
        </Figure>
      )
    case '6:2 (a)':
      return (
        <Figure caption="Parallel slab faces give equal incidence and emergence angles in the same surrounding medium. The outgoing ray shifts sideways.">
          <rect x="10" y="60" width="300" height="85" fill="#4588df20" />
          <path d="M114 10V169M166 40V200" strokeDasharray="4 4" />
          <path d="M54 10L114 60L166 145L226 195" stroke="#ce7610" strokeWidth="3" />
          <path d="M54 10L276 195" strokeDasharray="4 4" opacity=".5" />
          <text x="99" y="34">
            i
          </text>
          <text x="181" y="181">
            e
          </text>
          <text x="245" y="100">
            Glass
          </text>
          <text x="260" y="40">
            Air
          </text>
          <text x="52" y="181">
            Air
          </text>
        </Figure>
      )
    case '8:8 (a)':
      return (
        <Figure caption="Magnetic separation. The magnetic fraction follows the curved belt for longer and drops closer to the roller.">
          <rect x="20" y="50" width="188" height="48" rx="24" />
          <circle cx="44" cy="74" r="20" />
          <circle cx="184" cy="74" r="20" fill="#3980db30" />
          <text x="44" y="79">
            Plain
          </text>
          <text x="184" y="79">
            N S
          </text>
          <text x="49" y="23">
            Feed
          </text>
          <path d="M49 28V45l-4-5m4 5l4-5M90 40H160l-6-4m6 4l-6 4" />
          <text x="255" y="34">
            Magnetic
          </text>
          <path d="M248 40L203 65" />
          <path
            stroke="#3980db"
            strokeDasharray="3 5"
            strokeWidth="4"
            d="M65 46H184Q222 46 207 90L176 152"
          />
          <path stroke="#cf791a" strokeDasharray="3 5" strokeWidth="4" d="M184 46Q246 46 266 152" />
          <path d="M140 150v16h72v-16m16 0v16h72v-16" />
          <text x="164" y="188">
            Magnetic
          </text>
          <text x="267" y="188">
            Nonmagnetic
          </text>
        </Figure>
      )
    case '8:8 (b)':
      return (
        <Figure caption="Froth flotation. Mineral particles travel up with bubbles while much of the gangue stays in the tank.">
          <path d="M46 54V181H225V72H300" />
          <path d="M47 78H224V180H47Z" fill="#3980db22" stroke="none" />
          <path d="M135 13V134m-35 -6l70 12M9 99H66V155H86" strokeWidth="4" />
          <text x="180" y="23">
            Stirrer
          </text>
          <text x="23" y="89">
            Air
          </text>
          <text x="82" y="35">
            Froth
          </text>
          <text x="265" y="50">
            Overflow
          </text>
          <text x="184" y="114">
            Slurry
          </text>
          <text x="167" y="172">
            Gangue
          </text>
          {Array.from({ length: 15 }, (_, i) => (
            <circle key={i} cx={58 + i * 15} cy={63 + (i % 2) * 5} r="8" fill="#28936c33" />
          ))}
          {[87, 95, 108, 121, 140].map((y, i) => (
            <circle key={y} cx={81 + (i % 2) * 14} cy={y} r="5" />
          ))}
        </Figure>
      )
    case '8:8 (c)':
      return (
        <Figure caption="Alumina reduction cell. Aluminium collects below the electrolyte. Carbon anodes are gradually consumed.">
          <path d="M26 63V168H226V60" strokeWidth="8" />
          <path d="M31 80H221V137H31Z" fill="#cf791a2a" />
          <path d="M31 137H221V163H31Z" fill="#3980db33" />
          <path d="M71 40V95M131 40V95M191 40V95" strokeWidth="18" />
          <text x="128" y="20">
            Graphite anodes (+)
          </text>
          <text x="125" y="122">
            Molten electrolyte
          </text>
          <text x="125" y="155">
            Liquid aluminium
          </text>
          <text x="125" y="194">
            Carbon lining (−)
          </text>
          <path d="M221 149H297l-6-5m6 5l-6 5M209 74L250 43l-7 1m7-1l-1 7" />
          <text x="275" y="138">
            Outlet
          </text>
          <text x="273" y="39">
            CO₂
          </text>
        </Figure>
      )
    case '8:8 (d)':
      return (
        <Figure caption="Hydraulic separation. Rising water carries lighter gangue out. The denser ore settles at the base.">
          <path d="M43 53V140L116 174H150L223 140V75H300" />
          <path d="M45 76V139L116 172H150L221 139V76Z" fill="#3980db20" stroke="none" />
          <path d="M92 19H174L144 47V80H122V47Z" />
          <text x="133" y="35">
            Feed
          </text>
          <text x="259" y="48">
            Gangue
          </text>
          <text x="259" y="64">
            overflow
          </text>
          <text x="132" y="105">
            Suspension
          </text>
          <text x="132" y="195">
            Heavy concentrate
          </text>
          <path
            stroke="#3980db"
            d="M8 131H63V89l-5 7m5-7l5 7M133 149V117l-5 7m5-7l5 7M200 135V89l-5 7m5-7l5 7"
          />
          <text x="24" y="153">
            Water
          </text>
          <path d="M96 163H170L150 173H116Z" fill="#cf791a66" />
        </Figure>
      )
    case '7:2':
      return (
        <Figure caption="Spherical surfaces. Each radius joins a point on its surface to the corresponding centre of curvature. The focal length is OF₂.">
          <path d="M5 105H315" strokeDasharray="4 3" />
          <path d="M160 25A170 170 0 0 0 160 185A170 170 0 0 0 160 25Z" fill="#4588df24" />
          <path d="M310 105L150 48M10 105L170 162" stroke="#3980db" />
          <text x="235" y="60">
            R₁
          </text>
          <text x="85" y="155">
            R₂
          </text>
          <path d="M160 72H241m0 -4v8m-81 -8v8" stroke="#ce7610" />
          <text x="200" y="62">
            f
          </text>
          {['C₂', 'F₁', 'O', 'F₂', 'C₁'].map((t, i) => (
            <g key={t}>
              <circle cx={[10, 79, 160, 241, 310][i]} cy="105" r="2" fill="currentColor" />
              <text x={[10, 79, 160, 241, 310][i]} y={i < 2 ? 94 : 125}>
                {t}
              </text>
            </g>
          ))}
          <text x="58" y="33">
            Principal axis
          </text>
          <path d="M58 40V73L41 105" />
        </Figure>
      )
    case '10:3 (d)':
      return (
        <Figure caption="ISRO’s PSLV. Read the main stages from bottom to top. Side boosters and fairing are omitted for clarity.">
          {['Satellite', 'Stage 4', 'Stage 3', 'Stage 2', 'Stage 1'].map((t, i) => (
            <g key={t}>
              <rect
                x={i ? 119 : 130}
                y={9 + i * 40}
                width={i ? 82 : 60}
                height="31"
                rx="4"
                fill={i % 2 ? '#4588df30' : '#ce761026'}
              />
              <text x="160" y={29 + i * 40}>
                {t}
              </text>
            </g>
          ))}
          <path d="M86 178V26l-7 9m7 -9l7 9" stroke="#3980db" strokeWidth="3" />
          <text x="46" y="110">
            Ascent
          </text>
        </Figure>
      )
    case '9:2 (a)':
    case '9:2 (b)':
    case '9:2 (c)':
    case '9:2 (d)': {
      const rows =
        item.question === '2 (a)'
          ? ['H', '••', 'H  :  C  :  H', '••', 'H']
          : item.question === '2 (b)'
            ? ['H     H', '••    ••', 'C  ::  C', '••    ••', 'H     H']
            : item.question === '2 (c)'
              ? [
                  '      H            ',
                  '     ••    ••      ',
                  'H  :  C  :  O  :  H',
                  '     ••    ••      ',
                  '      H            ',
                ]
              : ['••', 'H  :  O  :  H', '••']
      return (
        <Figure caption="Electron pairs in a Lewis structure. A pair between atoms is shared. Oxygen also has two lone pairs.">
          {rows.map((r, i) => (
            <text
              key={i}
              x="160"
              y={110 + (i - (rows.length - 1) / 2) * 28}
              style={{ fontFamily: 'monospace', whiteSpace: 'pre', fontSize: 20 }}
            >
              {r}
            </text>
          ))}
        </Figure>
      )
    }
    case '7:3':
      return (
        <Figure caption="A convex lens forms a real, inverted image of equal height when the object is at twice the focal length. O is the optical centre.">
          <path d="M5 105H315" strokeDasharray="4 3" />
          <path d="M160 20Q132 105 160 190Q188 105 160 20Z" fill="#4588df20" />
          <path d="M32 105V53l-5 8m5-8l5 8M288 105V157l-5-8m5 8l5-8" strokeWidth="3" />
          <path d="M32 53H160L288 157" stroke="#ce7610" strokeWidth="2" />
          <path d="M32 53L288 157" stroke="#3980db" strokeWidth="2" />
          {['2F₁', 'F₁', 'O', 'F₂', '2F₂'].map((t, i) => (
            <g key={t}>
              <circle cx={32 + 64 * i} cy="105" r="2" fill="currentColor" />
              <text x={32 + 64 * i} y={i === 4 ? 94 : 124}>
                {t}
              </text>
            </g>
          ))}
          <text x="34" y="37">
            Object
          </text>
          <text x="283" y="179">
            Image
          </text>
          <text x="230" y="33">
            Convex lens
          </text>
        </Figure>
      )
    default:
      return null
  }
}
