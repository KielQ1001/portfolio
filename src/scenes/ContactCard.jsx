import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight, Check } from 'lucide-react'
import { contactData } from '../data/contactData'

const CARD_WIDTH = 318
const VIEWPORT_MARGIN = 16
const GAP_ABOVE_PEN = 22

export default function ContactCard({ anchor = null, onClose }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(contactData.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      // Fallback for restricted clipboard contexts
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    }
  }

  // Position directly above the 3D pen with safe viewport clamping so it never clips off-screen
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280
  const vh = typeof window !== 'undefined' ? window.innerHeight : 720
  const effectiveW = Math.min(CARD_WIDTH, vw - VIEWPORT_MARGIN * 2)

  let cardStyle
  if (anchor && Number.isFinite(anchor.x) && Number.isFinite(anchor.y)) {
    const left = Math.max(
      VIEWPORT_MARGIN,
      Math.min(anchor.x - effectiveW / 2, vw - effectiveW - VIEWPORT_MARGIN),
    )
    const bottom = Math.max(
      VIEWPORT_MARGIN,
      Math.min(vh - anchor.y + GAP_ABOVE_PEN, vh - 330),
    )
    cardStyle = {
      position: 'fixed',
      left: `${Math.round(left)}px`,
      bottom: `${Math.round(bottom)}px`,
      width: `${effectiveW}px`,
    }
  } else {
    cardStyle = {
      position: 'fixed',
      right: '56px',
      bottom: '132px',
      width: `${effectiveW}px`,
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
      onClick={onClose}
      className="no-print fixed inset-0 z-40 bg-transparent"
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Contact options"
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 6 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        onClick={(event) => event.stopPropagation()}
        style={{
          ...cardStyle,
          backgroundImage:
            'radial-gradient(rgba(120, 102, 82, 0.045) 1px, transparent 0)',
          backgroundSize: '14px 14px',
        }}
        className="rounded-sm border border-[#e6dfd4] bg-[#f7f5f0] px-7 py-6 text-[#26221e] shadow-[0_20px_54px_rgba(18,12,8,0.32),0_4px_12px_rgba(18,12,8,0.14)] select-none"
      >
        {/* Script / handwritten heading matching the warm stationery reference */}
        <h2
          style={{
            fontFamily:
              "'Segoe Print', 'Bradley Hand', 'Snell Roundhand', 'Apple Chancery', cursive",
          }}
          className="text-[25px] leading-tight font-medium tracking-[-0.015em] text-[#221f1c]"
        >
          {contactData.heading}
        </h2>

        <p className="mt-1 text-[13.5px] font-normal tracking-[-0.005em] text-[#786f64] select-text">
          {contactData.email}
        </p>

        <div className="my-4 h-px bg-[#dfd7cb]" />

        <div className="flex flex-col">
          <a
            href={contactData.gmailUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group -mx-2 flex items-center justify-between rounded px-2 py-2 text-[14.5px] font-normal text-[#26221e] transition-colors hover:bg-stone-900/4"
          >
            <span>Gmail</span>
            <ArrowUpRight
              className="h-3.5 w-3.5 text-[#786f64] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#26221e]"
              strokeWidth={1.6}
            />
          </a>

          <a
            href={contactData.outlookUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group -mx-2 flex items-center justify-between rounded px-2 py-2 text-[14.5px] font-normal text-[#26221e] transition-colors hover:bg-stone-900/4"
          >
            <span>Outlook</span>
            <ArrowUpRight
              className="h-3.5 w-3.5 text-[#786f64] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#26221e]"
              strokeWidth={1.6}
            />
          </a>

          <a
            href={contactData.mailtoUrl}
            className="-mx-2 flex items-center justify-between rounded px-2 py-2 text-[14.5px] font-normal text-[#26221e] transition-colors hover:bg-stone-900/4"
          >
            <span>Mail app</span>
          </a>
        </div>

        <div className="my-2 h-px bg-[#dfd7cb]" />

        <button
          type="button"
          onClick={handleCopy}
          className="-mx-2 flex w-[calc(100%+1rem)] cursor-pointer items-center justify-between rounded px-2 py-2 text-left text-[14.5px] font-normal text-[#26221e] transition-colors hover:bg-stone-900/4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400/50"
        >
          <span>{copied ? 'Copied' : 'Copy address'}</span>
          {copied && <Check className="h-3.5 w-3.5 text-[#5e7356]" strokeWidth={2} />}
        </button>
      </motion.div>
    </motion.div>
  )
}
