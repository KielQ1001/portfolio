import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Compass,
  Layers,
  Monitor,
  RotateCcw,
  RotateCw,
  Shuffle,
  Sparkles,
  Sun,
  X,
} from 'lucide-react'
import { clueCardsData } from '../data/clueCardsData'

const CARD_ICONS = {
  Compass,
  Sparkles,
  Layers,
  Monitor,
  Sun,
}

export default function CardsModal({ onBackToDesk }) {
  const [deck, setDeck] = useState(clueCardsData)
  const [activeIndex, setActiveIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)
  const [direction, setDirection] = useState(1)
  const [isShuffled, setIsShuffled] = useState(false)
  const isDraggingRef = useRef(false)

  const totalCards = deck.length
  const currentCard = deck[activeIndex]

  const goNext = useCallback(() => {
    setDirection(1)
    setIsFlipped(false)
    setActiveIndex((prev) => (prev + 1) % totalCards)
  }, [totalCards])

  const goPrev = useCallback(() => {
    setDirection(-1)
    setIsFlipped(false)
    setActiveIndex((prev) => (prev - 1 + totalCards) % totalCards)
  }, [totalCards])

  const jumpToCard = (targetIndex) => {
    if (targetIndex === activeIndex) return
    setDirection(targetIndex > activeIndex ? 1 : -1)
    setIsFlipped(false)
    setActiveIndex(targetIndex)
  }

  const handleShuffle = () => {
    const nextDeck = [...deck]
    for (let i = nextDeck.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[nextDeck[i], nextDeck[j]] = [nextDeck[j], nextDeck[i]]
    }
    setDeck(nextDeck)
    setActiveIndex(0)
    setIsFlipped(false)
    setDirection(1)
    setIsShuffled(true)
  }

  const handleReset = () => {
    setDeck(clueCardsData)
    setActiveIndex(0)
    setIsFlipped(false)
    setDirection(-1)
    setIsShuffled(false)
  }

  // Keyboard support: ArrowLeft / ArrowRight to browse, Space to flip
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault()
        goNext()
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault()
        goPrev()
      } else if (
        event.key === ' ' &&
        document.activeElement?.tagName !== 'BUTTON'
      ) {
        event.preventDefault()
        setIsFlipped((prev) => !prev)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [goNext, goPrev])

  // Peek cards stacked beneath the active card
  const upcomingCards = [1, 2].map((offset) => ({
    card: deck[(activeIndex + offset) % totalCards],
    offset,
  }))

  const ActiveIcon = CARD_ICONS[currentCard.icon] || Sparkles

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onClick={onBackToDesk}
      className="no-print fixed inset-0 z-40 flex items-center justify-center bg-stone-950/75 p-3 backdrop-blur-md sm:p-6"
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Interactive 5-card Clue Deck"
        initial={{ opacity: 0, scale: 0.88, x: 36, y: 24 }}
        animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, x: 24, y: 18 }}
        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
        onClick={(event) => event.stopPropagation()}
        className="flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-stone-900/95 shadow-[0_32px_90px_rgba(0,0,0,0.8)]"
      >
        {/* Top Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-stone-950/75 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToDesk}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-stone-900 px-3 py-1.5 text-xs font-medium text-stone-200 transition hover:border-amber-300/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-amber-300" />
              <span>Back to desk</span>
            </button>
            <div className="hidden items-center gap-2 text-xs text-stone-400 sm:flex">
              <Layers className="h-3.5 w-3.5 text-violet-300" />
              <span className="font-medium text-stone-200">Clue Deck</span>
              <span className="font-mono text-stone-500">
                {String(activeIndex + 1).padStart(2, '0')} /{' '}
                {String(totalCards).padStart(2, '0')}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShuffle}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-stone-200 transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              <Shuffle className="h-3.5 w-3.5 text-violet-300" />
              <span>Shuffle</span>
            </button>

            {isShuffled && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-stone-300 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            )}

            <button
              type="button"
              onClick={onBackToDesk}
              aria-label="Close clue cards modal"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/5 text-stone-300 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Interactive Stacked Deck Stage */}
        <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-4 py-7 sm:px-8 sm:py-9">
          <div className="card-perspective relative h-[390px] w-full max-w-[440px] sm:h-[420px]">
            {/* Peeking background cards in the stack */}
            {upcomingCards
              .slice()
              .reverse()
              .map(({ card, offset }) => (
                <div
                  key={card.id}
                  aria-hidden="true"
                  style={{
                    transform: `translateY(${offset * 14}px) scale(${1 - offset * 0.045}) rotate(${offset % 2 === 0 ? -2.4 : 2.2}deg)`,
                    opacity: 1 - offset * 0.28,
                  }}
                  className="pointer-events-none absolute inset-0 rounded-3xl border border-white/10 bg-stone-950/90 shadow-xl transition-transform duration-300"
                />
              ))}

            {/* Active Draggable & Flippable Card */}
            <AnimatePresence initial={false} custom={direction} mode="popLayout">
              <motion.div
                key={currentCard.id}
                custom={direction}
                initial={{
                  opacity: 0,
                  x: direction > 0 ? 110 : -110,
                  rotate: direction > 0 ? 7 : -7,
                  scale: 0.94,
                }}
                animate={{ opacity: 1, x: 0, rotate: 0, scale: 1 }}
                exit={{
                  opacity: 0,
                  x: direction > 0 ? -130 : 130,
                  rotate: direction > 0 ? -10 : 10,
                  scale: 0.92,
                }}
                transition={{ type: 'spring', stiffness: 310, damping: 27 }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.65}
                onDragStart={() => {
                  isDraggingRef.current = true
                }}
                onDragEnd={(_event, info) => {
                  if (info.offset.x < -85 || info.velocity.x < -420) {
                    goNext()
                  } else if (info.offset.x > 85 || info.velocity.x > 420) {
                    goPrev()
                  }
                  window.setTimeout(() => {
                    isDraggingRef.current = false
                  }, 50)
                }}
                className="absolute inset-0 cursor-grab active:cursor-grabbing"
              >
                <motion.div
                  onClick={() => {
                    if (isDraggingRef.current) return
                    setIsFlipped((prev) => !prev)
                  }}
                  animate={{ rotateY: isFlipped ? 180 : 0 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                  className="card-preserve-3d relative h-full w-full"
                >
                  {/* FRONT FACE */}
                  <div
                    className={`card-backface-hidden absolute inset-0 flex flex-col justify-between overflow-hidden rounded-3xl border border-white/15 bg-stone-950 p-6 shadow-2xl ring-1 sm:p-7 ${currentCard.accent.ring}`}
                  >
                    {/* Soft top gradient glow */}
                    <div
                      className={`pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b ${currentCard.accent.glow}`}
                    />

                    <div className="relative z-10 flex items-center justify-between">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${currentCard.accent.badge}`}
                      >
                        <ActiveIcon className="h-3.5 w-3.5" />
                        {currentCard.category}
                      </span>
                      <span className="font-mono text-xs font-semibold text-stone-400">
                        CARD {currentCard.number} / 05
                      </span>
                    </div>

                    <div className="relative z-10 my-auto py-4">
                      <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                        {currentCard.title}
                      </h2>
                      <p className="mt-2.5 text-sm font-medium text-stone-300">
                        {currentCard.tagline}
                      </p>
                      <p className="mt-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm leading-relaxed text-stone-400">
                        {currentCard.frontPrompt}
                      </p>
                    </div>

                    <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-stone-400">
                      <span className="inline-flex items-center gap-1.5 text-amber-200/90">
                        <RotateCw className="h-3.5 w-3.5" />
                        Click card to flip & reveal clue
                      </span>
                      <span className="font-mono text-[11px] text-stone-500">
                        Swipe ⇄
                      </span>
                    </div>
                  </div>

                  {/* BACK FACE */}
                  <div
                    style={{ transform: 'rotateY(180deg)' }}
                    className={`card-backface-hidden absolute inset-0 flex flex-col justify-between overflow-hidden rounded-3xl border border-white/15 bg-stone-950 p-6 shadow-2xl ring-1 sm:p-7 ${currentCard.accent.ring}`}
                  >
                    <div
                      className={`pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b ${currentCard.accent.glow}`}
                    />

                    <div className="relative z-10 flex items-center justify-between">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${currentCard.accent.badge}`}
                      >
                        Clue #{currentCard.number} · {currentCard.category}
                      </span>
                      <span className="text-xs text-stone-400">Back</span>
                    </div>

                    <div className="relative z-10 my-auto space-y-3 py-3">
                      <h3 className="text-xl font-semibold text-white">
                        {currentCard.backTitle}
                      </h3>
                      <p className="text-sm leading-relaxed text-stone-300">
                        {currentCard.backBody}
                      </p>
                      <ul className="space-y-2 pt-1">
                        {currentCard.highlights.map((item, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2.5 text-xs leading-relaxed text-stone-300 sm:text-[13px]"
                          >
                            <span
                              className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${currentCard.accent.dot}`}
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-stone-400">
                      <span className="inline-flex items-center gap-1.5 text-amber-200/90">
                        <RotateCw className="h-3.5 w-3.5" />
                        Click to flip back
                      </span>
                      <span className="font-mono text-[11px] text-stone-500">
                        ← / → keys
                      </span>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Bottom Deck Navigation & 5-Card Selector */}
        <div className="flex flex-col items-center gap-3 border-t border-white/10 bg-stone-950/75 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous card"
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/15 bg-stone-900 px-3.5 py-2 text-xs font-medium text-stone-200 transition hover:bg-stone-800 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Prev</span>
            </button>

            <button
              type="button"
              onClick={() => setIsFlipped((prev) => !prev)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-amber-300 px-4 py-2 text-xs font-semibold text-stone-950 shadow transition hover:bg-amber-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              <RotateCw className="h-3.5 w-3.5" />
              <span>{isFlipped ? 'Show front' : 'Flip card'}</span>
            </button>

            <button
              type="button"
              onClick={goNext}
              aria-label="Next card"
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/15 bg-stone-900 px-3.5 py-2 text-xs font-medium text-stone-200 transition hover:bg-stone-800 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* 5-card direct jump bar */}
          <div
            role="tablist"
            aria-label="Select clue card"
            className="flex flex-wrap items-center justify-center gap-1.5"
          >
            {deck.map((card, index) => {
              const isSelected = index === activeIndex
              return (
                <button
                  key={card.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => jumpToCard(index)}
                  className={`flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                    isSelected
                      ? 'border border-amber-300/60 bg-amber-300/15 text-amber-200'
                      : 'border border-white/10 bg-white/[0.03] text-stone-400 hover:bg-white/10 hover:text-stone-200'
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${card.accent.dot}`} />
                  <span className="font-mono">{card.number}</span>
                  <span className="hidden sm:inline">{card.category}</span>
                </button>
              )
            })}
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
