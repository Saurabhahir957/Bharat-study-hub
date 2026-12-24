import { tr, locale, locales, setLocale } from './i18n'
import { useState, useEffect, useRef, type ReactNode } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Bookmark,
  Check,
  ChevronDown,
  ChevronRight,
  GraduationCap,
  Home,
  Languages,
  Menu,
  Moon,
  Search,
  Sun,
  X,
  Library,
  CalendarDays,
  NotebookPen,
  FileText,
  Files,
  SquareSigma,
  Video,
  ClipboardCheck,
  ScrollText,
  AlarmClock,
  Brain,
  Layers,
  ChartNoAxesColumn,
  History,
  WifiOff,
  Shapes,
  BookMarked,
  ListChecks,
  School,
  type LucideIcon,
} from 'lucide-react'
import {
  status,
  libraries,
  tools,
  info,
  languages,
  native,
  stages,
  exams,
  boards,
  boardPath,
  pages,
  query,
  search,
  suggest,
  type Result,
} from './catalog'

export function useLocal<T>(key: string, initial: T): [T, (x: T) => void] {
  const [value, set] = useState<T>(initial)
  useEffect(() => {
    try {
      const raw = localStorage.getItem('bsh-' + key)
      if (raw) set(JSON.parse(raw))
    } catch {}
  }, [key])
  return [
    value,
    (x: T) => {
      set(x)
      try {
        localStorage.setItem('bsh-' + key, JSON.stringify(x))
      } catch {
        window.dispatchEvent(new Event('storage-failed'))
      }
    },
  ]
}
export function useParams() {
  const [params, set] = useState(new URLSearchParams())
  useEffect(() => set(new URLSearchParams(location.search)), [])
  return params
}
export const icons: Record<string, LucideIcon> = {
  notes: NotebookPen,
  textbooks: BookOpen,
  papers: FileText,
  samples: Files,
  formulas: SquareSigma,
  videos: Video,
  syllabus: ClipboardCheck,
  guides: ScrollText,
  practice: Brain,
  mock: AlarmClock,
  flashcards: Layers,
  planner: CalendarDays,
  progress: ChartNoAxesColumn,
  recent: History,
  offline: WifiOff,
  bookmarks: Bookmark,
  boards: School,
  exams: GraduationCap,
  revision: BookMarked,
  worksheets: ListChecks,
  diagrams: Shapes,
}
export const colorNames = ['blue', 'mint', 'purple', 'orange', 'rose', 'cyan']
export function Logo() {
  return (
    <a className="brand" href="/">
      <img width="48" height="45" src="/logo.svg" alt="" />
      <span>
        Bharat Study <b>Hub</b>
      </span>
    </a>
  )
}
const menus: Record<string, string[][]> = {
  Boards: [
    ['All boards', '/boards'],
    ...boards
      .slice(0, 6)
      .map((b) => [b.id + (b.region === 'National' ? '' : ' · ' + b.region), boardPath(b.id)]),
    ['Browse by class', '/classes'],
  ],
  'Study Materials': Object.entries(libraries).map(([k, v]) => [v, '/' + k]),
  Exams: [['Competitive exams', '/exams'], ...exams.map((e) => [e.title, '/exams/' + e.id])],
  Tools: Object.entries(tools).map(([k, v]) => [v, '/' + k]),
}
export function Header({ path }: { path: string }) {
  const [menu, open] = useState(''),
    [dark, mode] = useState(false),
    [mobile, toggle] = useState(false)
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    mode(document.documentElement.classList.contains('dark'))
    function outside(e: Event) {
      if (!ref.current?.contains(e.target as Node)) {
        open('')
        toggle(false)
      }
    }
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        open('')
        toggle(false)
      }
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [])
  return (
    <>
      <a className="skip" href="#main">
        {tr('Skip to content')}
      </a>
      <header ref={ref}>
        <div className="wrap head">
          <Logo />
          <nav aria-label="Main" className={mobile ? 'mainnav shown' : 'mainnav'}>
            <a className={path === '/' ? 'active' : ''} href="/">
              {tr('Home')}
            </a>
            {Object.entries(menus).map(([key, items]) => (
              <div className="menu" key={key}>
                <button
                  className={items.some((a) => path === a[1]) ? 'active' : ''}
                  onClick={() => open(menu === key ? '' : key)}
                  aria-expanded={menu === key}
                >
                  {tr(key)}
                  <ChevronDown size={15} />
                </button>
                {menu === key && (
                  <div className="popover">
                    {items.map(([label, url]) => (
                      <a key={url} href={url}>
                        {tr(label)}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>
          <div className="actions">
            {path !== '/' && (
              <a href="/search" className="round" aria-label={tr('Search')}>
                <Search />
              </a>
            )}
            <div className="menu">
              <button
                className="language"
                aria-label={locales[locale] + ' · ' + tr('Language & medium')}
                onClick={() => open(menu === 'lang' ? '' : 'lang')}
                aria-expanded={menu === 'lang'}
              >
                <Languages size={21} />
                <span>{locales[locale]}</span>
                <ChevronDown size={14} />
              </button>
              {menu === 'lang' && (
                <div className="popover lang">
                  <strong>{tr('Interface language')}</strong>
                  {locales.map((l, i) => (
                    <button key={l} aria-pressed={locale === i} onClick={() => setLocale(i)}>
                      {l}
                      {locale === i ? ' ✓' : ''}
                    </button>
                  ))}
                  <hr />
                  <a href="/languages">{tr('Study language')}</a>
                  {languages.map((l, i) => (
                    <a key={l} href={query('/search', { language: l })}>
                      {native[i]} {i > 0 && '· ' + l}
                    </a>
                  ))}
                </div>
              )}
            </div>
            <button
              aria-label={dark ? tr('Use light mode') : tr('Use dark mode')}
              className="round theme"
              onClick={() => {
                document.documentElement.classList.toggle('dark')
                mode(!dark)
                try {
                  localStorage.setItem('bsh-theme', dark ? 'light' : 'dark')
                } catch {}
              }}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
            <a href="/progress" className="btn my">
              <Bookmark size={18} />
              {tr('My Study')}
            </a>
            <button
              className="round hamburger"
              aria-label="Navigation"
              aria-expanded={mobile}
              onClick={() => toggle(!mobile)}
            >
              {mobile ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <nav className="bottom" aria-label="Mobile shortcuts">
        {[
          ['Home', '/', Home],
          ['Boards', '/boards', School],
          ['Library', '/library', Library],
          ['Practice', '/practice', Brain],
          ['My Study', '/progress', Bookmark],
        ].map(([label, url, I]) => {
          const Icon = I as LucideIcon
          return (
            <a key={String(url)} href={String(url)} className={path === url ? 'active' : ''}>
              <Icon size={20} />
              {tr(String(label))}
            </a>
          )
        })}
      </nav>
    </>
  )
}
export function Footer() {
  return (
    <footer>
      <div className="wrap foot">
        <div>
          <Logo />
          <p>One Nation. All Boards. Free Education.</p>
          <p>{tr('Independent learning resources for students in India.')}</p>
        </div>
        {[
          [
            ['Classes', '/classes'],
            ['Boards', '/boards'],
            ['Study materials', '/library'],
            ['Tools', '/tools'],
            ['Exams', '/exams'],
          ],
          ...[
            [0, 3],
            [3, 9],
          ].map(([a, b]) =>
            Object.entries(info)
              .slice(a, b)
              .map(([k, v]) => [v, '/' + k]),
          ),
        ].map((items, i) => (
          <div key={i}>
            <b>{tr(['Explore', 'Get in touch', 'Policies & help'][i])}</b>
            {items.map(([name, href]) => (
              <a href={href} key={href}>
                {tr(name)}
              </a>
            ))}
          </div>
        ))}
      </div>
    </footer>
  )
}
export function Breadcrumb({ title, parent }: { title: string; parent?: [string, string] }) {
  return (
    <nav className="crumb" aria-label="Breadcrumb">
      <a href="/">{tr('Home')}</a>
      <ChevronRight />
      {parent && (
        <>
          <a href={parent[1]}>{tr(parent[0])}</a>
          <ChevronRight />
        </>
      )}
      <span aria-current="page">{tr(title)}</span>
    </nav>
  )
}
export function Section({
  title,
  href,
  label,
  children,
}: {
  title: string
  href?: string
  label?: string
  children: ReactNode
}) {
  return (
    <section className="section">
      <div className="section-head">
        <h2>{tr(title)}</h2>
        {href && (
          <a className="inline-link" href={href}>
            {tr(label || tr('View all'))} <ArrowRight size={17} />
          </a>
        )}
      </div>
      {children}
    </section>
  )
}
export function Tiles({ items }: { items: Record<string, string> }) {
  return (
    <div className="tiles">
      {Object.entries(items).map(([k, label], i) => {
        let Icon = icons[k] || BookOpen
        return (
          <a href={'/' + k} key={k} className={'tile ' + colorNames[i % 6]}>
            <span className="ico">
              <Icon />
            </span>
            {tr(label)}
            <ChevronRight size={17} />
          </a>
        )
      })}
    </div>
  )
}
export function SearchBox({ value = '', onSearch }: { value?: string; onSearch?: (v: string) => void }) {
  const [v, set] = useState(value),
    [opened, show] = useState(false)
  useEffect(() => set(value), [value])
  const [compact, compress] = useState(false)
  useEffect(() => {
    const media = matchMedia('(max-width:1080px)')
    const update = () => compress(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  const [index, setIndex] = useState<Result[]>()
  useEffect(() => {
    if (!opened || index || onSearch) return
    let active = true
    suggest()
      .then((rows) => {
        if (active) setIndex(rows)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [opened, index, onSearch])
  const hits = opened && v.trim() ? search(v, index).slice(0, 5) : []
  return (
    <form
      className="searchbox"
      role="search"
      action="/search"
      onSubmit={(e) => {
        show(false)
        if (onSearch) {
          e.preventDefault()
          onSearch(v)
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) show(false)
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') show(false)
        if (e.key === 'ArrowDown') {
          e.preventDefault()
          let links = [...e.currentTarget.querySelectorAll('a')]
          links[links.indexOf(e.target as HTMLAnchorElement) + 1]?.focus()
        }
      }}
    >
      <Search size={23} />
      <input
        aria-label={tr('Search study materials')}
        type="search"
        name="q"
        autoComplete="off"
        maxLength={100}
        placeholder={
          compact ? tr('Search study materials') : tr('Search for a subject, chapter, exam or board')
        }
        value={v}
        onFocus={() => show(true)}
        onChange={(e) => {
          set(e.target.value)
          show(true)
        }}
      />
      <button className="btn">{tr('Search')}</button>
      {hits.length > 0 && (
        <div className="popover suggest">
          {hits.map((h) => (
            <a key={h.href} href={h.href}>
              {h.title}
              <small>{[tr(pages[h.kind]), h.board, h.year].filter(Boolean).join(' · ')}</small>
            </a>
          ))}
        </div>
      )}
    </form>
  )
}
export function HomePage() {
  return (
    <>
      <div className="hero">
        <div className="wrap hero-inner">
          <div className="intro">
            <h1>
              {tr('One Nation. All Boards.')}
              <br />
              <span>
                {tr('Free')}{' '}
                <span className="under">
                  {tr('Education.')}
                  <svg aria-hidden="true" viewBox="0 0 255 15">
                    <path d="M3 12Q110 -4 252 10Q133 5 3 15Z" fill="#ffb324" />
                  </svg>
                </span>
              </span>
            </h1>
            <p>
              {tr(
                'Free study materials for Classes 1–12, school boards and competitive exams across India.',
              )}
            </p>
            <SearchBox />
            <div className="popular">
              <b>{tr('Quick links')}</b>
              {[
                ['Class 10 Maths', '/ncert-class-10-maths'],
                ['NCERT Books', '/textbooks?q=NCERT'],
                ['JEE Main', '/exams/jee-main'],
              ].map(([t, h]) => (
                <a key={h} href={h}>
                  {tr(t)}
                </a>
              ))}
            </div>
          </div>
          <div className="art">
            <img
              src="/students.webp"
              srcSet="/students-small.webp 720w, /students.webp 1280w"
              sizes="(max-width:740px) 82vw, (max-width:1300px) 46vw, 610px"
              width="1280"
              height="853"
              fetchPriority="high"
              alt="Two students reading and taking notes together"
            />
          </div>
        </div>
      </div>
      <div className="wrap home">
        <Section title="Browse by class" href="/boards" label="View all boards">
          <div className="stages">
            {stages.map((s, i) => (
              <a className={'stage ' + colorNames[i]} href={'/classes?stage=' + s.id} key={s.id}>
                <span
                  className="stage-art"
                  style={{ backgroundPosition: (i % 2) * 100 + '% ' + Math.floor(i / 2) * 100 + '%' }}
                />
                <span className="stage-copy">
                  <strong>{tr(s.title)}</strong>
                  <span>
                    {tr('Classes')} {s.from}–{s.to}
                  </span>
                  <ArrowRight size={21} />
                </span>
              </a>
            ))}
          </div>
        </Section>
        <Section title="Explore study materials" href="/library">
          <Tiles
            items={Object.fromEntries(
              ['notes', 'textbooks', 'papers', 'samples', 'formulas', 'videos'].map((k) => [
                k,
                libraries[k],
              ]),
            )}
          />
        </Section>
        <Section title="Competitive exams" href="/exams">
          <div className="chips">
            {exams.map((x) => (
              <a key={x.id} href={'/exams/' + x.id}>
                {x.title}
                <ArrowUpRight size={17} />
              </a>
            ))}
          </div>
        </Section>
        <Section title="Study tools" href="/tools">
          <Tiles items={Object.fromEntries(Object.entries(tools).slice(0, 4))} />
        </Section>
      </div>
    </>
  )
}
export function Empty({ children }: { children: ReactNode }) {
  return (
    <div className="empty">
      <BookOpen />
      <p>{children}</p>
    </div>
  )
}
export function CheckButton({
  set,
  yes,
  label,
  done,
}: {
  set: () => void
  yes: boolean
  label: string
  done: string
}) {
  return (
    <button className="btn" onClick={set} aria-pressed={yes}>
      {yes && <Check size={17} />}
      {tr(yes ? done : label)}
    </button>
  )
}
export function ResultRow({ r, q = '', suffix = '' }: { r: Result; q?: string; suffix?: string }) {
  const Icon = icons[r.kind] || BookOpen
  const words = q
    .slice(0, 100)
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  const parts = words.length ? r.title.split(new RegExp('(' + words.join('|') + ')', 'ig')) : [r.title]
  const meta = [
    r.board,
    r.grades.length > 0 && r.grades.length <= 4 ? 'Class ' + r.grades.join(', ') : '',
    r.subject,
    r.year,
    r.languages.length <= 2 ? r.languages.join(' / ') : 'Multiple media',
    r.resource?.publisher,
  ].filter(Boolean)
  return (
    <a
      className="row"
      href={r.href + suffix}
      {...(r.resource ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      <span className="ico">
        <Icon />
      </span>
      <span className="grow">
        <strong>{parts.map((s, i) => (i % 2 ? <mark key={i}>{s}</mark> : s))}</strong>
        <small>{[...new Set(meta)].join(' · ') || pages[r.kind]}</small>
        {r.resource && (
          <small>
            Official {libraries[r.kind]?.toLowerCase()} · Link only · {r.resource.verified} ·{' '}
            {status(r.href) === 'Reachable' ? tr('Link checked') : tr('Availability unconfirmed')}
          </small>
        )}
        {r.lesson && (
          <small>
            Original notes ·{' '}
            {r.lesson.source === 'ref-38'
              ? 'NCERT textbook reference'
              : r.board === 'MSBSHSE'
                ? 'Textbook reference'
                : r.board
                  ? 'Syllabus reference'
                  : 'General practice'}
          </small>
        )}
      </span>
      {r.resource ? <ArrowUpRight /> : <ChevronRight />}
    </a>
  )
}
