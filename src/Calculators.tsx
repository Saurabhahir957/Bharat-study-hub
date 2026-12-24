import { tr } from './i18n'
import { useState } from 'react'
const unary: Record<string, (x: number) => number> = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  sqrt: Math.sqrt,
  log: Math.log10,
  ln: Math.log,
  abs: Math.abs,
  exp: Math.exp,
}
// Parse arithmetic only. No JavaScript evaluation or dynamic functions.
function calculate(input: string, x: number, degrees: boolean) {
  const expr = input.toLowerCase().replaceAll('π', 'pi').replaceAll('×', '*').replaceAll('÷', '/')
  const tokens = expr.match(/(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?|[a-z]+|[^\s]/g) || []
  let i = 0
  const eat = (s: string) => tokens[i] === s && !!++i
  function parse(min = 0): number {
    let a = 0
    const name = tokens[i]
    if (eat('-')) a = -parse(3)
    else if (eat('+')) a = parse(3)
    else if (eat('x')) a = x
    else if (eat('pi')) a = Math.PI
    else if (eat('e')) a = Math.E
    else if (eat('(')) {
      a = parse()
      if (!eat(')')) throw Error()
    } else if (Object.hasOwn(unary, name)) {
      i++
      if (!eat('(')) throw Error()
      let value = parse()
      if (!eat(')')) throw Error()
      if (['sin', 'cos', 'tan'].includes(name) && degrees) value *= Math.PI / 180
      if (name === 'tan' && Math.abs(Math.cos(value)) < 1e-14) throw Error()
      a = unary[name](value)
    } else {
      a = Number(tokens[i++])
      if (!Number.isFinite(a)) throw Error()
    }
    while (i < tokens.length) {
      const op = tokens[i],
        priority = op === '^' ? 3 : ['*', '/'].includes(op) ? 2 : ['+', '-'].includes(op) ? 1 : 0
      if (priority < min || !priority) break
      i++
      const b = parse(priority + (op === '^' ? 0 : 1))
      a = op === '^' ? a ** b : op === '*' ? a * b : op === '/' ? a / b : op === '+' ? a + b : a - b
    }
    if (!Number.isFinite(a)) throw Error()
    return a
  }
  try {
    const a = parse()
    return i === tokens.length ? a : NaN
  } catch {
    return NaN
  }
}
const show = (x: number) => (Number.isFinite(x) ? String(+x.toPrecision(11)) : '—')
function Plot() {
  const [f, write] = useState('x^2 - 4'),
    [x, setX] = useState('3'),
    [deg, toggle] = useState(false),
    [span, scale] = useState(10)
  const y = (x: number) => calculate(f, x, deg)
  let d = '',
    draw = false
  for (let i = 0; i <= 400; i++) {
    const py = 120 - (200 * y(((i - 200) * span) / 200)) / span
    if (!Number.isFinite(py) || Math.abs(py - 120) > 160) {
      draw = false
      continue
    }
    d += (draw ? 'L' : 'M') + i + ' ' + py.toFixed(2)
    draw = true
  }
  const result = x.trim() ? y(+x) : NaN
  return (
    <div className="lab-grid">
      <div>
        <label className="field">
          Expression
          <input value={f} onChange={(e) => write(e.target.value)} maxLength={120} spellCheck={false} />
        </label>
        <div className="question-nav">
          {[
            'sin(',
            'cos(',
            'tan(',
            'sqrt(',
            'log(',
            'ln(',
            'π',
            'x',
            '^',
            '(',
            ')',
            '*',
            '/',
            '+',
            '-',
            'Clear',
          ].map((v) => (
            <button key={v} onClick={() => write(v === 'Clear' ? '' : (f + v).slice(0, 120))}>
              {v}
            </button>
          ))}
        </div>
        <div className="filters">
          <label className="field">
            Value of x<input type="number" value={x} onChange={(e) => setX(e.target.value)} />
          </label>
          <label className="field">
            Angles
            <select value={deg ? 'Degrees' : 'Radians'} onChange={() => toggle(!deg)}>
              <option>Radians</option>
              <option>Degrees</option>
            </select>
          </label>
        </div>
        <output className="exam-badge">
          {Number.isFinite(result) ? 'f(x) = ' + show(result) : 'Check the expression or input domain.'}
        </output>
        <p>
          Use * for multiplication. Try 2*sin(x) or sqrt(16) + 3^2. The plot samples 401 points and may
          miss sharp changes.
        </p>
      </div>
      <figure>
        <svg viewBox="0 0 400 240" role="img" aria-label={'Graph of ' + f}>
          {Array.from({ length: 21 }, (_, i) => (
            <path key={i} stroke="var(--line)" d={'M' + i * 20 + ' 0v240M0 ' + i * 20 + 'h400'} />
          ))}
          <path d="M0 120h400M200 0v240" stroke="var(--text)" />
          <path d={d} stroke="var(--action)" strokeWidth="2.5" fill="none" />
          {Number.isFinite(result) && Math.abs(+x) <= span && Math.abs(result) <= span * 0.6 && (
            <circle
              cx={200 + (200 * +x) / span}
              cy={120 - (200 * result) / span}
              r="4"
              fill="var(--ink)"
            />
          )}
        </svg>
        <label className="field">
          x from −{span} to {span} · y from −{show(span * 0.6)} to {show(span * 0.6)}
          <input type="range" value={span} min="1" max="50" onChange={(e) => scale(+e.target.value)} />
        </label>
      </figure>
    </div>
  )
}
const units: Record<string, Record<string, number>> = {
  Length: { m: 1, km: 1000, cm: 0.01, mm: 0.001, ft: 0.3048, in: 0.0254 },
  Mass: { kg: 1, g: 0.001, mg: 0.000001, tonne: 1000, lb: 0.45359237 },
  Time: { s: 1, min: 60, h: 3600, day: 86400 },
  Speed: { 'm/s': 1, 'km/h': 1 / 3.6, mph: 0.44704 },
  Area: { 'm²': 1, 'cm²': 0.0001, 'km²': 1e6, ha: 10000 },
  Volume: { L: 1, mL: 0.001, 'm³': 1000 },
  Temperature: { '°C': 1, '°F': 5 / 9, K: 1 },
}
function Convert() {
  const [dimension, choose] = useState('Length'),
    [value, edit] = useState('1'),
    [a, start] = useState('km'),
    [b, end] = useState('m')
  const u = units[dimension],
    offset = (s: string) => (s === '°F' ? 32 : s === 'K' ? 273.15 : 0)
  const base = (+value - offset(a)) * u[a]
  return (
    <>
      <div className="filters">
        <label className="field">
          Quantity
          <select
            value={dimension}
            onChange={(e) => {
              const k = e.target.value
              choose(k)
              const names = Object.keys(units[k])
              start(names[0])
              end(names[1])
            }}
          >
            {Object.keys(units).map((k) => (
              <option value={k} key={k}>
                {k}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          Value
          <input type="number" value={value} onChange={(e) => edit(e.target.value)} />
        </label>
        {[a, b].map((v, i) => (
          <label className="field" key={i}>
            {i ? 'To' : 'From'}
            <select value={v} onChange={(e) => (i ? end : start)(e.target.value)}>
              {Object.keys(u).map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <output className="exam-badge">
        {!value
          ? '—'
          : dimension === 'Temperature' && base < -273.15
            ? 'Below absolute zero'
            : show(base / u[b] + offset(b)) + ' ' + b}
      </output>
    </>
  )
}
function Marks() {
  const [rows, set] = useState([['42', '50']])
  const total = (i: number) => rows.reduce((a, b) => a + Number(b[i]), 0)
  const valid = rows.every(([a, b]) => a && +a >= 0 && +b > 0 && +a <= +b)
  return (
    <>
      {rows.map((r, i) => (
        <div className="filters" key={i}>
          {r.map((v, j) => (
            <label className="field" key={j}>
              {j ? 'Maximum marks' : 'Marks obtained'} {i + 1}
              <input
                type="number"
                min="0"
                value={v}
                onChange={(e) =>
                  set(
                    rows.map((row, k) =>
                      k !== i ? row : row.map((cell, m) => (m === j ? e.target.value : cell)),
                    ),
                  )
                }
              />
            </label>
          ))}
          {rows.length > 1 && (
            <button className="inline-link" onClick={() => set(rows.filter((_, k) => i !== k))}>
              {tr('Remove')}
            </button>
          )}
        </div>
      ))}
      <div className="actions flex-wrap">
        <button
          className="outline"
          disabled={rows.length >= 24}
          onClick={() => set([...rows, ['', '100']])}
        >
          {tr('Add subject')}
        </button>
        <output className="exam-badge">
          {valid
            ? total(0) + ' / ' + total(1) + ' · ' + show((total(0) * 100) / total(1)) + '%'
            : 'Enter marks between zero and the maximum.'}
        </output>
      </div>
    </>
  )
}
const elements =
  'H Hydrogen,He Helium,Li Lithium,Be Beryllium,B Boron,C Carbon,N Nitrogen,O Oxygen,F Fluorine,Ne Neon,Na Sodium,Mg Magnesium,Al Aluminium,Si Silicon,P Phosphorus,S Sulfur,Cl Chlorine,Ar Argon,K Potassium,Ca Calcium,Sc Scandium,Ti Titanium,V Vanadium,Cr Chromium,Mn Manganese,Fe Iron,Co Cobalt,Ni Nickel,Cu Copper,Zn Zinc,Ga Gallium,Ge Germanium,As Arsenic,Se Selenium,Br Bromine,Kr Krypton,Rb Rubidium,Sr Strontium,Y Yttrium,Zr Zirconium,Nb Niobium,Mo Molybdenum,Tc Technetium,Ru Ruthenium,Rh Rhodium,Pd Palladium,Ag Silver,Cd Cadmium,In Indium,Sn Tin,Sb Antimony,Te Tellurium,I Iodine,Xe Xenon,Cs Caesium,Ba Barium,La Lanthanum,Ce Cerium,Pr Praseodymium,Nd Neodymium,Pm Promethium,Sm Samarium,Eu Europium,Gd Gadolinium,Tb Terbium,Dy Dysprosium,Ho Holmium,Er Erbium,Tm Thulium,Yb Ytterbium,Lu Lutetium,Hf Hafnium,Ta Tantalum,W Tungsten,Re Rhenium,Os Osmium,Ir Iridium,Pt Platinum,Au Gold,Hg Mercury,Tl Thallium,Pb Lead,Bi Bismuth,Po Polonium,At Astatine,Rn Radon,Fr Francium,Ra Radium,Ac Actinium,Th Thorium,Pa Protactinium,U Uranium,Np Neptunium,Pu Plutonium,Am Americium,Cm Curium,Bk Berkelium,Cf Californium,Es Einsteinium,Fm Fermium,Md Mendelevium,No Nobelium,Lr Lawrencium,Rf Rutherford,Db Dubnium,Sg Seaborgium,Bh Bohrium,Hs Hassium,Mt Meitnerium,Ds Darmstadtium,Rg Roentgenium,Cn Copernicium,Nh Nihonium,Fl Flerovium,Mc Moscovium,Lv Livermorium,Ts Tennessine,Og Oganesson'.split(
    ',',
  )
function position(n: number) {
  const p = [2, 10, 18, 36, 54, 86, 118].findIndex((v) => n <= v) + 1
  const i = n - [0, 2, 10, 18, 36, 54, 86][p - 1]
  const inner = p > 5 && i >= 3 && i <= 17
  return {
    p,
    row: inner ? p + 2 : p,
    col: inner
      ? i
      : p === 1 && i === 2
        ? 18
        : p > 1 && p < 4 && i > 2
          ? i + 10
          : p > 5 && i > 17
            ? i - 14
            : i,
  }
}
function Table() {
  const [number, pick] = useState(6),
    [query, find] = useState('')
  const a = position(number)
  return (
    <>
      <label className="field">
        {tr('Find an element')}
        <input type="search" value={query} onChange={(e) => find(e.target.value)} />
      </label>
      <p role="status">
        <strong>{elements[number - 1]}</strong> · Atomic number {number} · Period {a.p} ·{' '}
        {a.row > 7 ? (a.p === 6 ? 'Lanthanide' : 'Actinide') : 'Group ' + a.col}
      </p>
      <div className="elements" tabIndex={0} role="region" aria-label={tr('Periodic table')}>
        {elements.map((name, i) => {
          const n = i + 1,
            { row, col } = position(n)
          return (
            <button
              key={n}
              title={name}
              aria-label={name + ' ' + n}
              hidden={
                !!query && !name.toLowerCase().includes(query.toLowerCase()) && query !== String(n)
              }
              style={query ? {} : { gridColumn: col, gridRow: row }}
              onClick={() => pick(n)}
              aria-pressed={number === n}
            >
              <small>{n}</small>
              {name.split(' ')[0]}
            </button>
          )
        })}
      </div>
      {query &&
        !elements.some(
          (name, i) => name.toLowerCase().includes(query.toLowerCase()) || query === String(i + 1),
        ) && <p>{tr('No matches')}</p>}
    </>
  )
}
export function Calculators() {
  const tools = ['Calculator & graph', 'Unit converter', 'Marks & percentage', 'Periodic table']
  const [i, select] = useState(0)
  return (
    <>
      <div className="chips">
        {tools.map((label, k) => (
          <button key={label} aria-pressed={i === k} onClick={() => select(k)}>
            {tr(label)}
          </button>
        ))}
        <a href="/formulas">{tr('Formula finder →')}</a>
      </div>
      {[Plot, Convert, Marks, Table].map((Widget, k) => (
        <section className="panel" key={k} hidden={i !== k}>
          <h2>{tr(tools[k])}</h2>
          <Widget />
        </section>
      ))}
    </>
  )
}
