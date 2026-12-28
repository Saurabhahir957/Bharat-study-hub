import type { Exercise } from './mhTypes'
import type { ReactNode } from 'react'
const outlines = [
  [
    'Hydra',
    'M34 12Q38 24 33 39H50Q43 25 49 12M27 4Q25 19 42 11Q61 19 56 4M42 11Q34 8 36 2M42 11Q49 10 48 3M48 27Q63 29 58 20m-6 1q6 5 12-1',
  ],
  [
    'Jellyfish',
    'M16 20C18 -3 63 -3 66 20Q55 17 42 21Q26 17 16 20ZM25 20q6 4 0 9t0 10M35 20q6 4 0 9t0 10M46 20q6 4 0 9t0 10M56 20q6 4 0 9t0 10',
  ],
  ['Planaria', 'M26 6Q41 11 56 6L51 15Q51 32 41 40Q31 33 31 15ZM36 13h1m8 0h1M41 20v9'],
  ['Roundworm', 'M11 35C22 -12 64 59 71 5C57 47 23 -21 11 35Z'],
  [
    'Butterfly',
    'M41 10V39M41 13L35 4M41 13L47 4M41 22C10 -15 8 22 25 24C4 38 37 47 41 22C45 47 78 38 57 24C74 22 72 -15 41 22Z',
  ],
  [
    'Earthworm',
    'M7 27Q19 6 41 18T75 16Q63 39 41 26T7 27ZM21 15L24 22M26 14L29 21M32 15L35 23M46 21L44 28M52 23L50 30M58 24L56 31M64 23L62 30',
  ],
  [
    'Octopus',
    'M33 22C19 -5 63 -5 49 22M34 17h1m11 0h1M33 22Q23 17 10 23M33 22Q20 23 13 31M35 22Q27 25 23 38M38 22Q32 30 34 40M44 22Q50 30 48 40M47 22Q55 25 59 38M49 22Q62 23 69 31M49 22Q59 17 72 23',
  ],
  ['Starfish', 'M41 2L47 15L62 16L50 25L54 40L41 31L28 40L32 25L20 16L35 15Z'],
  [
    'Shark',
    'M5 22Q15 13 32 14L38 3L43 14L62 19L76 6L71 21L76 32L62 24L41 27L47 36L30 27Q17 29 5 22ZM17 19h1M23 17l-1 7m5-7l-1 7',
  ],
  [
    'Frog',
    'M14 17Q16 8 23 9Q31 1 34 11Q48 9 56 24Q69 36 46 35L35 37L49 24Q59 24 48 31M14 17Q13 24 31 25L25 35H14M23 13h1M31 25L35 33H30',
  ],
  [
    'Wall lizard',
    'M4 23Q11 14 17 19Q38 14 48 21Q67 29 77 9Q68 35 47 26Q33 33 17 25ZM20 18L14 10L21 6M21 27L17 36L26 38M44 20L50 11L44 6M44 28L49 36L56 34M12 21h1',
  ],
  [
    'Pigeon',
    'M5 14L15 9Q25 1 30 15L53 23L74 23L63 31Q19 45 15 17ZM19 11h1M28 18Q28 30 54 29ZM34 34V40H28M42 34V40H36',
  ],
]

function Diagram({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <figure className="science-figure">
      <svg
        viewBox="0 0 320 224"
        role="img"
        aria-label={caption}
        stroke="currentColor"
        strokeWidth="1.6"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {children}
      </svg>
      <figcaption>{caption}</figcaption>
    </figure>
  )
}
const maps: Record<string, [string, string, string, string, string, string]> = {
  '7:4': [
    'Reuse of treated water',
    'Cleaning',
    'Toilet flushing',
    'Landscaping',
    'Industrial cooling',
    'Each use must meet its own water-quality standard. Treatment for irrigation does not establish drinking-water safety.',
  ],
  '8:6': [
    'Biotechnology benefits',
    'Vaccines and tests',
    'Food preservation',
    'Improved crops',
    'Waste treatment',
    'Four branches of the chart. In your notebook, expand them with the additional examples in the answer.',
  ],
  '9:4': [
    'Managing stress',
    'Regular sleep',
    'Physical activity',
    'Talk to a trusted adult',
    'Breaks between tasks',
    'Choose support that fits the situation. Persistent distress deserves help from a trusted adult or counsellor.',
  ],
  '10:10': [
    'Before a disaster',
    'Identify hazards',
    'Map safe exits',
    'Assign roles',
    'Rehearse and review',
    'A school plan should account for accessibility, assembly points and safe communication with families.',
  ],
}
const flows: Record<string, [string, ...string[]]> = {
  '4:1': [
    'Energy travels from the rice plant to consumers in this paddy field food chain.',
    'Paddy (producer)',
    'Grasshopper',
    'Frog',
    'Snake',
    'Eagle',
  ],
  '5:10 (a)': [
    'A fuel-fired thermal station transfers energy through steam.',
    'Chemical energy of fuel',
    'Heat in the boiler',
    'Moving steam',
    'Rotating turbine',
    'Generator → electricity',
  ],
  '5:10 (b)': [
    'A nuclear station changes the heat source, but still uses a turbine and generator.',
    'Nuclear energy',
    'Heat carried by coolant',
    'Moving steam',
    'Rotating turbine',
    'Generator → electricity',
  ],
  '5:10 (c)': [
    'Solar thermal generation uses heat to make steam. Photovoltaic cells work differently.',
    'Sunlight',
    'Mirrors concentrate light',
    'Hot fluid makes steam',
    'Steam turns turbine',
    'Generator → electricity',
  ],
  '5:10 (d)': [
    'Energy stored by elevated water is transferred to the turbine.',
    'Gravitational potential energy',
    'Flowing water',
    'Turbine rotation',
    'Generator → electricity',
  ],
  '5:14 (a)': [
    'Main energy changes at a solar thermal power station.',
    'Radiant energy',
    'Thermal energy',
    'Kinetic energy of steam',
    'Mechanical energy of turbine',
    'Electrical energy',
  ],
}
export default function ScienceTwoFigures({ item }: { item: Exercise }) {
  const key = item.chapter + ':' + item.question
  const map = maps[key]
  if (map)
    return (
      <Diagram caption={map[5]}>
        <path d="M80 55L160 112L240 55M80 169L160 112L240 169" stroke="#3980db" />
        {[map[0], ...map.slice(1, 5)].map((t, i) => {
          const x = i === 0 ? 160 : i % 2 ? 80 : 240,
            y = i === 0 ? 112 : i <= 2 ? 42 : 182
          return (
            <g key={t}>
              <rect
                x={x - (i ? 76 : 95)}
                y={y - 19}
                width={i ? 152 : 190}
                height="38"
                rx="10"
                fill={i ? '#d7e8ff' : '#163c74'}
              />
              <text x={x} y={y + 4} style={{ fill: i ? '#132b54' : 'white', fontSize: i ? 12 : 13 }}>
                {t}
              </text>
            </g>
          )
        })}
      </Diagram>
    )
  const flow = flows[key]
  if (flow) {
    const [caption, ...steps] = flow
    return (
      <Diagram caption={caption}>
        {steps.map((step, i) => (
          <g key={step} transform={'translate(0 ' + (6 + i * 46 + (5 - steps.length) * 23) + ')'}>
            <rect x="33" width="254" height="28" rx="8" fill={i % 2 ? '#3693d925' : '#20a97726'} />
            <text x="160" y="19">
              {step}
            </text>
            {i < steps.length - 1 && <path d="M160 29v14l-5-5m5 5l5-5" />}
          </g>
        ))}
      </Diagram>
    )
  }
  switch (key) {
    case '6:10':
      return (
        <Diagram caption="Outline guide only. Use the answer to add identifying structures and classification. Animals are not drawn to scale.">
          {outlines.map(([animal, path], i) => (
            <g
              key={animal}
              transform={'translate(' + (i % 4) * 80 + ' ' + (Math.floor(i / 4) * 74 + 3) + ')'}
            >
              <path d={path} fill="#3980db1c" />
              <text x="40" y="58" style={{ fontSize: 11 }}>
                {animal}
              </text>
            </g>
          ))}
        </Diagram>
      )
    case '3:6 (c)':
      return (
        <Diagram caption="Section through a flower. Anthers produce pollen. The stigma receives pollen and ovules lie inside the ovary.">
          <path
            d="M149 166Q60 118 93 37Q122 54 149 139M171 166Q260 118 227 37Q198 54 171 139"
            fill="#d987c832"
          />
          <path
            d="M160 170V216M140 157Q78 156 75 136Q124 139 140 157M180 157Q242 156 245 136Q196 139 180 157"
            fill="#20a97744"
          />
          <path d="M122 75Q121 139 147 159M198 75Q199 139 173 159" strokeWidth="3" />
          {[122, 198].map((x) => (
            <ellipse key={x} cx={x} cy="69" rx="8" ry="14" fill="#e2af4460" />
          ))}
          <path d="M156 37V120C119 159 150 181 160 174C170 181 201 159 164 120V37Z" fill="#20a97740" />
          <ellipse cx="160" cy="33" rx="14" ry="6" fill="#20a97766" />
          <circle cx="154" cy="145" r="5" />
          <circle cx="166" cy="156" r="5" />
          <path d="M83 19H135L149 30M72 70H114M72 111H125M172 90H248M170 155L248 177M180 145L251 127M222 59L258 27M93 151L60 178" />
          <text x="54" y="23">
            Stigma
          </text>
          <text x="43" y="74">
            Anther
          </text>
          <text x="40" y="115">
            Filament
          </text>
          <text x="272" y="94">
            Style
          </text>
          <text x="276" y="181">
            Ovule
          </text>
          <text x="279" y="131">
            Ovary
          </text>
          <text x="279" y="30">
            Petal
          </text>
          <text x="36" y="182">
            Sepal
          </text>
        </Diagram>
      )
    case '3:6 (d)':
      return (
        <Diagram caption="An example cycle without pregnancy. The cycle starts on the first day of bleeding. Timing varies and the diagram cannot predict fertile days.">
          <path d="M41 55V160H298" />
          <path fill="#dc657630" d="M42 104Q63 151 92 150Q179 99 224 86Q264 75 297 105V159H42Z" />
          <path d="M170 55V160" strokeDasharray="4 4" />
          <text x="160" y="22">
            Uterine lining thickness
          </text>
          <text x="76" y="74">
            Shedding
          </text>
          <text x="129" y="115">
            Rebuild
          </text>
          <text x="240" y="63">
            Thick lining
          </text>
          <text x="44" y="179">
            Day 1
          </text>
          <text x="170" y="179">
            Ovulation
          </text>
          <text x="268" y="179">
            Cycle end
          </text>
          <text x="160" y="207">
            Time →
          </text>
        </Diagram>
      )
    case '1:1':
      return (
        <Diagram caption="Different lines of evidence for evolution. Shared bone patterns can reveal common ancestry even when limbs perform different jobs.">
          {[
            'Body form',
            'Bone patterns',
            'Fossils',
            'Embryos',
            'Vestigial parts',
            'Connecting links',
          ].map((label, i) => {
            const x = i % 2 ? 247 : 73,
              y = 25 + Math.floor(i / 2) * 87
            return (
              <g key={label}>
                <path d={'M160 112L' + x + ' ' + y} />
                <rect x={x - 64} y={y - 16} width="128" height="32" rx="9" fill="#d7e8ff" />
                <text style={{ fill: '#132b54' }} x={x} y={y + 5}>
                  {label}
                </text>
              </g>
            )
          })}
          <circle cx="160" cy="112" r="11" fill="#3980db" />
        </Diagram>
      )
    case '2:5 (diagram)':
      return (
        <Diagram caption="Simplified pathways. Fatty acids supply acetyl-CoA. After nitrogen removal, amino acid carbon skeletons can enter at several points.">
          <text x="160" y="18">
            Glucose
          </text>
          <text x="160" y="55">
            Glycolysis
          </text>
          <text x="160" y="92">
            Pyruvate
          </text>
          <text x="160" y="133">
            Acetyl-CoA
          </text>
          <text x="160" y="173">
            Krebs cycle
          </text>
          <text x="49" y="90">
            Fats
          </text>
          <text x="49" y="133">
            Fatty acids
          </text>
          <text x="268" y="90">
            Proteins
          </text>
          <text x="268" y="133">
            Amino acids
          </text>
          <path d="M160 23v16l-4-5m4 5l4-5M160 61v16l-4-5m4 5l4-5M160 98v20l-4-5m4 5l4-5M160 140v18l-4-5m4 5l4-5M49 98v20l-4-5m4 5l4-5M89 128h29l-5-4m5 4l-5 4M268 98v20l-4-5m4 5l4-5M268 140v28H206l5-4m-5 4l5 4" />
          <text x="160" y="211">
            Electron transport → most ATP
          </text>
        </Diagram>
      )
    case '5:14 (b)':
      return (
        <Diagram caption="Each panel represents 18 V at 3 A. Four in series yield 72 V. Three parallel rows supply 9 A at that voltage under matching conditions.">
          <path d="M19 16V177M301 16V177" />
          <text x="42" y="20">
            −
          </text>
          <text x="277" y="20">
            +
          </text>
          {[48, 105, 162].map((y) => (
            <g key={y}>
              <path d={'M19 ' + y + 'H301'} />
              {[55, 125, 195, 265].map((x) => (
                <g key={x}>
                  <rect x={x - 26} y={y - 15} width="52" height="30" rx="5" fill="#d7e8ff" />
                  <text style={{ fill: '#132b54' }} x={x} y={y + 5}>
                    18 V
                  </text>
                </g>
              ))}
              <text x="160" y={y + 32}>
                3 A
              </text>
            </g>
          ))}
          <text x="160" y="217">
            72 V × 9 A = 648 W
          </text>
        </Diagram>
      )
    default:
      return null
  }
}
