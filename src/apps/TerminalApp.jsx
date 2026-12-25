import { useEffect, useMemo, useRef, useState } from 'react'
import Fuse from 'fuse.js'
import { terminalQA, terminalStarterPrompts } from '../data/terminalQA'
import { useWindowManager } from '../os/WindowContext'

const SHELL_COMMANDS = [
  'help',
  'whoami',
  'about',
  'projects',
  'skills',
  'contact',
  'open',
  'clear',
]

const OPENABLE_APPS = ['finder', 'notes', 'browser', 'settings']

const STOP_WORDS = new Set([
  'a',
  'about',
  'an',
  'and',
  'are',
  'be',
  'can',
  'do',
  'did',
  'for',
  'get',
  'have',
  'how',
  'i',
  'in',
  'is',
  'it',
  'me',
  'my',
  'of',
  'on',
  'or',
  'please',
  'show',
  'tell',
  'the',
  'to',
  'what',
  'whats',
  'where',
  'with',
  'you',
  'your',
])

const INITIAL_ENTRIES = [
  {
    id: 'boot-banner',
    kind: 'system',
    title: 'Portfolio OS Shell · Static Q&A',
    lines: [
      'Type a command (`help`, `about`, `projects`, `skills`, `open finder`) or ask a question in plain English.',
    ],
  },
]

function findById(id) {
  return terminalQA.find((item) => item.id === id) || null
}

function runNaturalSearch(fuse, rawQuery) {
  const cleaned = rawQuery
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

  if (!cleaned) return null

  const tokens = cleaned
    .split(' ')
    .filter((token) => token.length >= 2 && !STOP_WORDS.has(token))

  const candidates = []
  if (tokens.length > 0) {
    const joined = tokens.join(' ')
    candidates.push(joined)
    tokens.forEach((token) => {
      if (!candidates.includes(token)) candidates.push(token)
    })
  } else {
    candidates.push(cleaned)
  }

  let bestMatch = null
  candidates.forEach((candidate) => {
    const results = fuse.search(candidate)
    if (results.length > 0) {
      const top = results[0]
      if (!bestMatch || (top.score ?? 1) < (bestMatch.score ?? 1)) {
        bestMatch = top
      }
    }
  })

  if (bestMatch && (bestMatch.score ?? 1) <= 0.38) {
    return bestMatch.item
  }
  return null
}

export default function TerminalApp({ bounds }) {
  const { openApp } = useWindowManager()
  const [entries, setEntries] = useState(INITIAL_ENTRIES)
  const [inputValue, setInputValue] = useState('')
  const [history, setHistory] = useState([])
  const [historyCursor, setHistoryCursor] = useState(-1)
  const [draftBeforeHistory, setDraftBeforeHistory] = useState('')

  const scrollRef = useRef(null)
  const inputRef = useRef(null)
  const entrySeqRef = useRef(1)

  const fuse = useMemo(
    () =>
      new Fuse(terminalQA, {
        includeScore: true,
        ignoreLocation: true,
        threshold: 0.38,
        fieldNormWeight: 0.5,
        minMatchCharLength: 2,
        keys: [
          { name: 'keywords', weight: 0.5 },
          { name: 'title', weight: 0.25 },
          { name: 'tags', weight: 0.15 },
          { name: 'answer', weight: 0.1 },
        ],
      }),
    [],
  )

  useEffect(() => {
    const container = scrollRef.current
    if (container) {
      container.scrollTop = container.scrollHeight
    }
  }, [entries])

  const appendEntry = (prompt, output) => {
    entrySeqRef.current += 1
    const stamp = entrySeqRef.current
    setEntries((prev) => [
      ...prev,
      { id: `cmd-${stamp}`, kind: 'command', prompt },
      { id: `out-${stamp}`, ...output },
    ])
  }

  const executeInput = (rawText) => {
    const trimmed = rawText.trim()
    if (!trimmed) return

    setHistory((prev) => [...prev, trimmed])
    setHistoryCursor(-1)
    setDraftBeforeHistory('')
    setInputValue('')

    const lower = trimmed.toLowerCase()
    const [cmd, ...rest] = lower.split(/\s+/)
    const arg = rest.join(' ')

    if (cmd === 'clear') {
      setEntries([])
      return
    }

    if (cmd === 'help') {
      appendEntry(trimmed, {
        kind: 'help',
        title: 'Available Commands',
        commands: [
          { cmd: 'help', desc: 'Show available commands and tips' },
          { cmd: 'whoami', desc: 'Print engineer identity summary' },
          { cmd: 'about', desc: 'Background and craft philosophy' },
          { cmd: 'projects', desc: 'Highlighted portfolio builds' },
          { cmd: 'skills', desc: 'Core technologies and stack' },
          { cmd: 'contact', desc: 'Email, GitHub, and LinkedIn' },
          {
            cmd: 'open <app>',
            desc: 'Launch finder, notes, browser, or settings',
          },
          { cmd: 'clear', desc: 'Clear terminal output' },
        ],
        footer:
          'You can also ask free-text questions like "Where did you study?" or "Are you hiring/available?"',
      })
      return
    }

    if (cmd === 'whoami') {
      appendEntry(trimmed, {
        kind: 'answer',
        title: 'alex.rivera',
        lines: [
          'Full-Stack Software Engineer & UI Systems Builder · San Francisco, CA',
        ],
      })
      return
    }

    if (['about', 'projects', 'skills', 'contact'].includes(cmd) && !arg) {
      const qa = findById(cmd)
      appendEntry(trimmed, {
        kind: 'answer',
        title: qa?.title || cmd,
        lines: [qa?.answer || 'No entry found.'],
        tags: qa?.tags,
      })
      return
    }

    if (cmd === 'open') {
      if (!arg) {
        appendEntry(trimmed, {
          kind: 'muted',
          lines: [
            `Usage: open <app>  (available: ${OPENABLE_APPS.join(', ')})`,
          ],
        })
        return
      }
      if (OPENABLE_APPS.includes(arg)) {
        openApp(arg, bounds)
        appendEntry(trimmed, {
          kind: 'success',
          lines: [`Opened ${arg}.`],
        })
        return
      }
      appendEntry(trimmed, {
        kind: 'muted',
        lines: [
          `Unknown app "${arg}". Try: ${OPENABLE_APPS.map((a) => `open ${a}`).join(', ')}`,
        ],
      })
      return
    }

    // Natural-language Q&A via memoized Fuse.js index
    const matched = runNaturalSearch(fuse, trimmed)
    if (matched) {
      appendEntry(trimmed, {
        kind: 'answer',
        title: matched.title,
        lines: [matched.answer],
        tags: matched.tags,
      })
      return
    }

    appendEntry(trimmed, {
      kind: 'muted',
      lines: [
        `No close match for "${trimmed}". Try typing \`help\` or ask about experience, projects, skills, education, or contact.`,
      ],
    })
  }

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowUp') {
      if (history.length === 0) return
      event.preventDefault()
      if (historyCursor === -1) {
        setDraftBeforeHistory(inputValue)
        const nextIdx = history.length - 1
        setHistoryCursor(nextIdx)
        setInputValue(history[nextIdx])
      } else if (historyCursor > 0) {
        const nextIdx = historyCursor - 1
        setHistoryCursor(nextIdx)
        setInputValue(history[nextIdx])
      }
      return
    }

    if (event.key === 'ArrowDown') {
      if (historyCursor === -1) return
      event.preventDefault()
      if (historyCursor < history.length - 1) {
        const nextIdx = historyCursor + 1
        setHistoryCursor(nextIdx)
        setInputValue(history[nextIdx])
      } else {
        setHistoryCursor(-1)
        setInputValue(draftBeforeHistory)
      }
      return
    }

    if (event.key === 'Tab') {
      event.preventDefault()
      const raw = inputValue.trimStart()
      const lower = raw.toLowerCase()
      if (!lower) return

      if (lower.startsWith('open ')) {
        const partialApp = lower.slice(5)
        const appMatch = OPENABLE_APPS.find((app) =>
          app.startsWith(partialApp),
        )
        if (appMatch) {
          setInputValue(`open ${appMatch}`)
        }
        return
      }

      const cmdMatch = SHELL_COMMANDS.find((cmd) => cmd.startsWith(lower))
      if (cmdMatch) {
        setInputValue(cmdMatch === 'open' ? 'open ' : cmdMatch)
      }
    }
  }

  return (
    <div
      onClick={() => {
        const selection = window.getSelection()?.toString()
        if (!selection) {
          inputRef.current?.focus()
        }
      }}
      className="flex h-full w-full flex-col overflow-hidden bg-[#1c1c1e] font-mono text-[12.5px] leading-relaxed text-[#e7e5e0] select-text"
    >
      {/* Clickable starter prompt chips */}
      <div className="flex shrink-0 flex-wrap items-center gap-1.5 border-b border-white/[0.08] bg-[#232326] px-3.5 py-2 select-none">
        <span className="mr-1 text-[10.5px] tracking-wide text-stone-400">
          Try:
        </span>
        {terminalStarterPrompts.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={(event) => {
              event.stopPropagation()
              executeInput(prompt)
              inputRef.current?.focus()
            }}
            className="cursor-pointer rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] text-[#dedad2] transition-colors hover:border-[#e0b074]/45 hover:bg-[#e0b074]/12 hover:text-[#f6e6cf] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#e0b074]"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Scrollable terminal transcript */}
      <div
        ref={scrollRef}
        className="flex-1 space-y-2.5 overflow-y-auto px-4 py-3.5"
      >
        {entries.map((entry) => {
          if (entry.kind === 'command') {
            return (
              <div key={entry.id} className="flex items-baseline gap-2 pt-1">
                <span className="shrink-0 text-[#8fb596]">alex@desk</span>
                <span className="shrink-0 text-stone-500">~ %</span>
                <span className="text-[#f7f4ee]">{entry.prompt}</span>
              </div>
            )
          }

          if (entry.kind === 'help') {
            return (
              <div
                key={entry.id}
                className="space-y-2 rounded-lg border border-white/[0.06] bg-white/[0.025] p-3"
              >
                <div className="text-[11px] font-semibold tracking-wider text-[#e0b074] uppercase">
                  {entry.title}
                </div>
                <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                  {entry.commands.map((item) => (
                    <div key={item.cmd} className="flex items-baseline gap-2">
                      <span className="w-24 shrink-0 text-[#8fb596]">
                        {item.cmd}
                      </span>
                      <span className="text-[11.5px] text-stone-400">
                        {item.desc}
                      </span>
                    </div>
                  ))}
                </div>
                <p className="border-t border-white/[0.06] pt-2 text-[11.5px] text-stone-400">
                  {entry.footer}
                </p>
              </div>
            )
          }

          if (entry.kind === 'success') {
            return (
              <div key={entry.id} className="pl-2 text-[#8fb596]">
                {entry.lines.map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>
            )
          }

          if (entry.kind === 'muted') {
            return (
              <div key={entry.id} className="pl-2 text-stone-400">
                {entry.lines.map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>
            )
          }

          return (
            <div key={entry.id} className="space-y-1 pl-2">
              {entry.title && (
                <div className="text-[11.5px] font-semibold text-[#e0b074]">
                  {entry.title}
                </div>
              )}
              {entry.lines.map((line, i) => (
                <p key={i} className="text-[#dfdcd5]">
                  {line}
                </p>
              ))}
              {entry.tags?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {entry.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded bg-white/[0.05] px-1.5 py-0.5 text-[10px] text-stone-400"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )
        })}

        {/* Active interactive prompt line */}
        <form
          onSubmit={(event) => {
            event.preventDefault()
            executeInput(inputValue)
          }}
          className="flex items-center gap-2 pt-1"
        >
          <span className="shrink-0 text-[#8fb596]">alex@desk</span>
          <span className="shrink-0 text-stone-500">~ %</span>
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(event) => setInputValue(event.target.value)}
            onKeyDown={handleKeyDown}
            autoFocus
            autoComplete="off"
            spellCheck={false}
            aria-label="Terminal command input"
            placeholder="type a command or ask a question..."
            className="min-w-0 flex-1 border-none bg-transparent text-[#f7f4ee] caret-[#e0b074] placeholder:text-stone-600 focus:outline-none"
          />
        </form>
      </div>
    </div>
  )
}
