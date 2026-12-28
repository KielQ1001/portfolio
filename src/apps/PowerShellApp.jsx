import { useEffect, useMemo, useRef, useState } from 'react'
import Fuse from 'fuse.js'
import { terminalQA, terminalStarterPrompts } from '../data/terminalQA'
import { useWindowManager } from '../os/WindowContext'

const SHELL_COMMANDS = [
  'help',
  'whoami',
  'neofetch',
  'about',
  'projects',
  'skills',
  'contact',
  'open',
  'clear',
]

const APP_ALIASES = {
  explorer: 'explorer',
  files: 'explorer',
  finder: 'explorer',
  chrome: 'chrome',
  browser: 'chrome',
  notepad: 'notepad',
  notes: 'notepad',
  powershell: 'powershell',
  terminal: 'powershell',
  media: 'media',
  quicktime: 'media',
  settings: 'settings',
  recycle: 'recycle',
  trash: 'recycle',
  resume: 'pdf',
  pdf: 'pdf',
}

const OPENABLE_LABELS = [
  'explorer',
  'chrome',
  'notepad',
  'media',
  'settings',
  'recycle',
  'resume',
]

const STOP_WORDS = new Set([
  'a',
  'an',
  'and',
  'about',
  'are',
  'can',
  'do',
  'for',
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
  'tell',
  'the',
  'to',
  'what',
  'whats',
  'where',
  'you',
  'your',
])

function findById(id) {
  return terminalQA.find((item) => item.id === id) || null
}

function runNaturalSearch(fuse, rawQuery) {
  const normalized = rawQuery
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

  if (!normalized) return null

  const fullResults = fuse.search(normalized)
  if (fullResults.length > 0 && (fullResults[0].score ?? 1) <= 0.36) {
    return fullResults[0].item
  }

  const tokens = normalized
    .split(' ')
    .filter((token) => token.length >= 3 && !STOP_WORDS.has(token))

  let bestItem = null
  let bestScore = Infinity

  for (const token of tokens) {
    const res = fuse.search(token)
    if (res.length > 0) {
      const score = res[0].score ?? 1
      if (score < bestScore) {
        bestScore = score
        bestItem = res[0].item
      }
    }
  }

  if (bestItem && bestScore <= 0.36) {
    return bestItem
  }

  return null
}

const WELCOME_ENTRY = {
  id: 'welcome-banner',
  kind: 'banner',
  lines: [
    'Windows PowerShell',
    'Copyright (C) Microsoft Corporation. All rights reserved.',
    '',
    'Portfolio Q&A Shell · Type `help`, `neofetch`, `open explorer`, or ask any question.',
  ],
}

export default function PowerShellApp({ bounds }) {
  const { openApp } = useWindowManager()
  const [entries, setEntries] = useState([WELCOME_ENTRY])
  const [inputValue, setInputValue] = useState('')
  const [history, setHistory] = useState([])
  const [historyIndex, setHistoryIndex] = useState(-1)

  const scrollRef = useRef(null)
  const inputRef = useRef(null)
  const entrySeqRef = useRef(1)

  const fuse = useMemo(
    () =>
      new Fuse(terminalQA, {
        includeScore: true,
        threshold: 0.38,
        ignoreLocation: true,
        minMatchCharLength: 2,
        fieldNormWeight: 0.5,
        keys: [
          { name: 'keywords', weight: 0.45 },
          { name: 'title', weight: 0.3 },
          { name: 'tags', weight: 0.15 },
          { name: 'answer', weight: 0.1 },
        ],
      }),
    [],
  )

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    el.scrollTop = el.scrollHeight
  }, [entries])

  const appendEntry = (promptText, responseEntry) => {
    const seq = entrySeqRef.current
    entrySeqRef.current += 1
    setEntries((prev) => [
      ...prev,
      { id: `cmd-${seq}`, kind: 'command', prompt: promptText },
      { id: `out-${seq}`, ...responseEntry },
    ])
  }

  const executeInput = (rawText) => {
    const trimmed = rawText.trim()
    if (!trimmed) return

    setHistory((prev) => [...prev, trimmed])
    setHistoryIndex(-1)
    setInputValue('')

    const parts = trimmed.split(/\s+/)
    const cmd = parts[0].toLowerCase()
    const arg = parts.slice(1).join(' ').toLowerCase()

    if (cmd === 'clear' || cmd === 'cls') {
      setEntries([])
      return
    }

    if (cmd === 'help') {
      appendEntry(trimmed, {
        kind: 'help',
        title: 'Available PowerShell Commands',
        commands: [
          { cmd: 'help', desc: 'Show commands and usage' },
          { cmd: 'whoami', desc: 'Quick engineer intro' },
          { cmd: 'neofetch', desc: 'Windows 11 / MSI system summary' },
          { cmd: 'about', desc: 'Background and focus' },
          { cmd: 'projects', desc: 'Highlighted portfolio builds' },
          { cmd: 'skills', desc: 'Core technologies and stack' },
          { cmd: 'contact', desc: 'Email, GitHub, and LinkedIn' },
          {
            cmd: 'open <app>',
            desc: 'Launch explorer, chrome, notepad, media, settings, recycle, resume',
          },
          { cmd: 'clear', desc: 'Clear console output' },
        ],
        footer:
          'You can also ask free-text questions like "Tell me about WiseTickets" or "Are you relocating to Sydney?"',
      })
      return
    }

    if (cmd === 'whoami') {
      appendEntry(trimmed, {
        kind: 'answer',
        title: 'msi-workstation\\kiel.quinn',
        lines: [
          'Junior Frontend / React Developer · Sydney, NSW (Arriving 4 Feb 2027)',
        ],
      })
      return
    }

    if (cmd === 'neofetch' || cmd === 'sysinfo') {
      appendEntry(trimmed, {
        kind: 'neofetch',
        specs: [
          ['OS', 'Windows 11 Pro (Portfolio Edition)'],
          ['Host', 'MSI Modern Studio Laptop'],
          ['User', 'kiel.quinn@msi-workstation'],
          ['Shell', 'Windows PowerShell 7.4'],
          ['Stack', 'React 19 · Vite · Tailwind CSS · Three.js · Fuse.js'],
          ['Location', 'London, UK -> Sydney, NSW (Feb 2027)'],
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

    if (cmd === 'open' || cmd === 'start') {
      if (!arg) {
        appendEntry(trimmed, {
          kind: 'muted',
          lines: [
            `Usage: open <app>  (available: ${OPENABLE_LABELS.join(', ')})`,
          ],
        })
        return
      }
      const targetAppId = APP_ALIASES[arg]
      if (targetAppId) {
        openApp(targetAppId, bounds)
        appendEntry(trimmed, {
          kind: 'success',
          lines: [`Launching ${arg}...`],
        })
        return
      }
      appendEntry(trimmed, {
        kind: 'muted',
        lines: [
          `Unknown app "${arg}". Try: ${OPENABLE_LABELS.map((a) => `open ${a}`).join(', ')}`,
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
        `No close match found for "${trimmed}".`,
        'Type `help` for commands, or ask about projects, WiseTickets, skills, experience, certifications, or contact.',
      ],
    })
  }

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowUp') {
      if (history.length === 0) return
      event.preventDefault()
      const nextIdx =
        historyIndex === -1 ? history.length - 1 : Math.max(0, historyIndex - 1)
      setHistoryIndex(nextIdx)
      setInputValue(history[nextIdx])
      return
    }

    if (event.key === 'ArrowDown') {
      if (history.length === 0 || historyIndex === -1) return
      event.preventDefault()
      if (historyIndex >= history.length - 1) {
        setHistoryIndex(-1)
        setInputValue('')
      } else {
        const nextIdx = historyIndex + 1
        setHistoryIndex(nextIdx)
        setInputValue(history[nextIdx])
      }
      return
    }

    if (event.key === 'Tab') {
      event.preventDefault()
      const current = inputValue.trim().toLowerCase()
      if (!current) return

      if (current.startsWith('open ')) {
        const prefix = current.slice(5)
        const match = OPENABLE_LABELS.find((app) => app.startsWith(prefix))
        if (match) setInputValue(`open ${match}`)
        return
      }

      const cmdMatch = SHELL_COMMANDS.find((cmd) => cmd.startsWith(current))
      if (cmdMatch) {
        setInputValue(cmdMatch === 'open' ? 'open ' : cmdMatch)
      }
    }
  }

  return (
    <div
      onClick={() => inputRef.current?.focus()}
      className="flex h-full w-full flex-col overflow-hidden bg-[#0c111d] font-mono text-[12.5px] leading-relaxed text-[#e6edf7] select-text"
    >
      {/* Quick Starter Prompt Chips (PowerShell Dark Slate Bar) */}
      <div className="flex shrink-0 flex-wrap items-center gap-1.5 border-b border-white/[0.08] bg-[#11192b] px-3.5 py-2 select-none">
        <span className="mr-1 text-[10.5px] font-medium tracking-wider text-[#7aa2d4] uppercase">
          Quick queries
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
            className="cursor-pointer rounded-md border border-[#60cdff]/20 bg-[#1a2640] px-2.5 py-0.5 font-sans text-[11px] text-[#dce8f8] transition hover:border-[#60cdff]/50 hover:bg-[#223354] hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#60cdff]"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Scrollable PowerShell Console Transcript */}
      <div
        ref={scrollRef}
        className="flex-1 space-y-2.5 overflow-y-auto px-4 py-3.5"
      >
        {entries.map((entry) => {
          if (entry.kind === 'banner') {
            return (
              <div key={entry.id} className="space-y-0.5 text-[12px] text-[#9fb3ce]">
                {entry.lines.map((line, idx) => (
                  <p key={idx} className={idx === 0 ? 'font-semibold text-[#60cdff]' : ''}>
                    {line || '\u00A0'}
                  </p>
                ))}
              </div>
            )
          }

          if (entry.kind === 'command') {
            return (
              <div key={entry.id} className="flex flex-wrap items-baseline gap-1.5 pt-1">
                <span className="shrink-0 text-[#60cdff]">PS C:\Users\kiel&gt;</span>
                <span className="text-[#f8fbff]">{entry.prompt}</span>
              </div>
            )
          }

          if (entry.kind === 'neofetch') {
            return (
              <div
                key={entry.id}
                className="flex flex-wrap items-center gap-5 rounded-lg border border-[#60cdff]/15 bg-[#121c30] p-3.5"
              >
                <pre className="text-[11px] leading-tight text-[#60cdff]">
{`████████  ████████
████████  ████████
████████  ████████

████████  ████████
████████  ████████
████████  ████████`}
                </pre>
                <div className="space-y-1 text-[11.5px]">
                  {entry.specs.map(([k, v]) => (
                    <div key={k} className="flex gap-2">
                      <span className="w-18 shrink-0 font-semibold text-[#60cdff]">
                        {k}:
                      </span>
                      <span className="text-[#dce6f5]">{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            )
          }

          if (entry.kind === 'help') {
            return (
              <div
                key={entry.id}
                className="space-y-2 rounded-lg border border-white/[0.08] bg-[#121a2b] p-3"
              >
                <div className="text-[11px] font-semibold tracking-wider text-[#60cdff] uppercase">
                  {entry.title}
                </div>
                <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                  {entry.commands.map((item) => (
                    <div key={item.cmd} className="flex items-baseline gap-2">
                      <span className="w-24 shrink-0 text-[#f3d17a]">
                        {item.cmd}
                      </span>
                      <span className="text-[11.5px] text-slate-300">
                        {item.desc}
                      </span>
                    </div>
                  ))}
                </div>
                <p className="border-t border-white/[0.08] pt-2 text-[11.5px] text-slate-400">
                  {entry.footer}
                </p>
              </div>
            )
          }

          if (entry.kind === 'success') {
            return (
              <div key={entry.id} className="pl-2 text-[#6ee7b7]">
                {entry.lines.map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>
            )
          }

          if (entry.kind === 'muted') {
            return (
              <div key={entry.id} className="pl-2 text-slate-400">
                {entry.lines.map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>
            )
          }

          return (
            <div key={entry.id} className="space-y-1 pl-2">
              {entry.title && (
                <div className="text-[11.5px] font-semibold text-[#f3d17a]">
                  {entry.title}
                </div>
              )}
              {entry.lines.map((line, i) => (
                <p key={i} className="text-[#dce6f4]">
                  {line}
                </p>
              ))}
              {entry.tags?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {entry.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded bg-[#60cdff]/10 px-1.5 py-0.5 text-[10px] text-[#93c5fd]"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )
        })}

        {/* Active interactive PowerShell prompt */}
        <form
          onSubmit={(event) => {
            event.preventDefault()
            executeInput(inputValue)
          }}
          className="flex items-center gap-1.5 pt-1"
        >
          <span className="shrink-0 text-[#60cdff]">PS C:\Users\kiel&gt;</span>
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(event) => setInputValue(event.target.value)}
            onKeyDown={handleKeyDown}
            autoFocus
            autoComplete="off"
            spellCheck={false}
            aria-label="PowerShell command input"
            placeholder="type a command or ask a question..."
            className="min-w-0 flex-1 border-none bg-transparent text-[#f8fbff] caret-[#60cdff] placeholder:text-slate-600 focus:outline-none"
          />
        </form>
      </div>
    </div>
  )
}
