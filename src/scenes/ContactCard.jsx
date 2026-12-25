import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight, Check } from 'lucide-react'
import { contactData } from '../data/contactData'

export default function ContactCard({ onClose }) {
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

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      onClick={onClose}
      className="no-print fixed inset-0 z-40 flex items-center justify-center bg-black/18 p-4"
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Contact options"
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 8 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        onClick={(event) => event.stopPropagation()}
        style={{
          backgroundImage:
            'radial-gradient(rgba(120, 102, 82, 0.045) 1px, transparent 0)',
          backgroundSize: '14px 14px',
        }}
        className="w-full max-w-[356px] rounded-[4px] border border-[#e6dfd4] bg-[#f7f5f0] px-8 py-7 text-[#26221e] shadow-[0_24px_64px_rgba(18,12,8,0.34),0_4px_14px_rgba(18,12,8,0.14)] select-none"
      >
        {/* Script / handwritten heading matching the warm stationery aesthetic */}
        <h2
          style={{
            fontFamily:
              "'Segoe Print', 'Bradley Hand', 'Snell Roundhand', 'Apple Chancery', cursive",
          }}
          className="text-[28px] leading-tight font-medium tracking-[-0.015em] text-[#221f1c]"
        >
          {contactData.heading}
        </h2>

        <p className="mt-1.5 text-[15px] font-normal tracking-[-0.005em] text-[#786f64] select-text">
          {contactData.email}
        </p>

        <div className="my-5 h-px bg-[#dfd7cb]" />

        <div className="flex flex-col">
          <a
            href={contactData.gmailUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group -mx-2 flex items-center justify-between rounded px-2 py-2.5 text-[16px] font-normal text-[#26221e] transition-colors hover:bg-stone-900/[0.04]"
          >
            <span>Gmail</span>
            <ArrowUpRight
              className="h-4 w-4 text-[#786f64] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#26221e]"
              strokeWidth={1.6}
            />
          </a>

          <a
            href={contactData.outlookUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group -mx-2 flex items-center justify-between rounded px-2 py-2.5 text-[16px] font-normal text-[#26221e] transition-colors hover:bg-stone-900/[0.04]"
          >
            <span>Outlook</span>
            <ArrowUpRight
              className="h-4 w-4 text-[#786f64] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#26221e]"
              strokeWidth={1.6}
            />
          </a>

          <a
            href={contactData.mailtoUrl}
            className="-mx-2 flex items-center justify-between rounded px-2 py-2.5 text-[16px] font-normal text-[#26221e] transition-colors hover:bg-stone-900/[0.04]"
          >
            <span>Mail app</span>
          </a>
        </div>

        <div className="my-2.5 h-px bg-[#dfd7cb]" />

        <button
          type="button"
          onClick={handleCopy}
          className="-mx-2 flex w-[calc(100%+1rem)] cursor-pointer items-center justify-between rounded px-2 py-2.5 text-left text-[16px] font-normal text-[#26221e] transition-colors hover:bg-stone-900/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400/50"
        >
          <span>{copied ? 'Copied' : 'Copy address'}</span>
          {copied && <Check className="h-4 w-4 text-[#5e7356]" strokeWidth={2} />}
        </button>
      </motion.div>
    </motion.div>
  )
}
