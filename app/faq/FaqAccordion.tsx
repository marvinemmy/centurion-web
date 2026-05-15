'use client'

import { useState } from 'react'

interface FaqItem { q: string; a: string }
interface FaqCat { cat: string; items: FaqItem[] }

export default function FaqAccordion({ faqs }: { faqs: FaqCat[] }) {
  const [open, setOpen] = useState<string | null>(null)

  return (
    <div className="faq-wrap">
      {faqs.map((cat, ci) => (
        <div key={ci} className="faq-cat">
          <h3 className="faq-cat-title">{cat.cat}</h3>
          {cat.items.map((item, ii) => {
            const id = `${ci}-${ii}`
            const isOpen = open === id
            return (
              <div key={ii} className={`faq-item${isOpen ? ' open' : ''}`}>
                <button
                  className="faq-q"
                  onClick={() => setOpen(isOpen ? null : id)}
                  aria-expanded={isOpen}
                >
                  <span>{item.q}</span>
                  <span className="faq-icon">{isOpen ? '−' : '+'}</span>
                </button>
                <div className="faq-a" style={{ maxHeight: isOpen ? '400px' : '0' }}>
                  <div className="faq-a-inner">{item.a}</div>
                </div>
              </div>
            )
          })}
        </div>
      ))}
      <style>{`
        .faq-wrap { display:flex;flex-direction:column;gap:0;margin-bottom:40px; }
        .faq-cat { margin-bottom:40px; }
        .faq-cat-title { font-family:var(--H);font-size:16px;font-weight:700;color:var(--gold2);margin-bottom:16px;letter-spacing:.02em; }
        .faq-item { border:1px solid var(--border);border-radius:12px;overflow:hidden;margin-bottom:8px;transition:border-color 0.2s; }
        .faq-item.open { border-color:rgba(196,150,58,0.25); }
        .faq-q { width:100%;background:var(--glass);padding:18px 20px;display:flex;justify-content:space-between;align-items:center;cursor:pointer;font-size:15px;font-weight:600;text-align:left;color:var(--fg);border:none;font-family:var(--B);gap:16px;transition:background 0.2s; }
        .faq-q:hover { background:var(--glass2); }
        .faq-icon { color:var(--gold);font-size:20px;flex-shrink:0;font-weight:400;line-height:1;width:20px;text-align:center; }
        .faq-a { overflow:hidden;transition:max-height 0.4s cubic-bezier(0.16,1,0.3,1); }
        .faq-a-inner { padding:16px 20px;font-size:14px;color:var(--muted);line-height:1.8;border-top:1px solid var(--border); }
      `}</style>
    </div>
  )
}
