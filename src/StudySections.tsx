import {
  BookMarked,
  BookOpenText,
  ClipboardList,
  FileClock,
  FileQuestionMark,
  NotebookPen,
  RefreshCcw,
  ListChecks,
} from 'lucide-react'
import './studySections.css'

const sections = [
  ['Notes', 'Chapter Notes', NotebookPen],
  ['Solutions', 'Textbook Solutions', BookOpenText],
  ['Test', 'Interactive Quiz', ListChecks],
  ['PYQ', 'Previous Year Questions', FileClock],
  ['Papers', 'Practice Papers', ClipboardList],
  ['Textbook', 'Textbooks', BookMarked],
  ['Important', 'Important Questions', FileQuestionMark],
  ['Revision', 'Revision Material', RefreshCcw],
] as const

type Props = { mode: string; onSelect: (mode: string) => void }

export default function StudySections({ mode, onSelect }: Props) {
  return (
    <nav className="studySections" aria-label="Study sections">
      {sections.map(([key, label, Icon]) => (
        <button type="button" key={key} aria-pressed={mode === key} onClick={() => onSelect(key)}>
          <Icon aria-hidden="true" size={19} strokeWidth={1.9} />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  )
}
