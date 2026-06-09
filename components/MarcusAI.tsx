'use client'

import { useEffect, useRef, useState, useCallback } from 'react'

// ── Types ──────────────────────────────────────────────────────────────────────

type Role = 'user' | 'assistant'

interface Attachment {
  type:      'image' | 'text'
  data:      string
  mediaType: string
  name:      string
  preview?:  string
}

interface ChatMessage {
  id:          string
  role:        Role
  content:     string
  link?:       { url: string; label: string }
  pending?:    boolean
  attachment?: Pick<Attachment, 'type' | 'preview' | 'name'>
}

interface SSEEvent {
  type:     string
  content?: string
  name?:    string
  url?:     string
  label?:   string
  message?: string
}

interface MemoryItem {
  id:       string
  category: string
  key:      string
  value:    string
}

// ── Constants ──────────────────────────────────────────────────────────────────

const uid = () => Math.random().toString(36).slice(2, 10)

const TOOL_INFO: Record<string, { label: string; sym: string }> = {
  web_search:       { label: 'Searching web',      sym: '⬡' },
  get_weather:      { label: 'Checking weather',   sym: '◈' },
  get_time:         { label: 'Getting time',        sym: '○' },
  recommend_course: { label: 'Finding courses',    sym: '◇' },
  open_link:        { label: 'Opening link',        sym: '↗' },
  code_helper:      { label: 'Writing code',       sym: '▣' },
  generate_project: { label: 'Building project',  sym: '⬡' },
  youtube_search:   { label: 'Searching YouTube',  sym: '▷' },
  flight_finder:    { label: 'Searching flights',  sym: '△' },
  save_memory:      { label: 'Saving to memory',   sym: '◎' },
  get_memory:       { label: 'Reading memory',     sym: '◎' },
  translate_text:   { label: 'Translating',        sym: '⬡' },
  calculate:        { label: 'Calculating',        sym: '▨' },
}

const ACCEPTED = 'image/jpeg,image/png,image/gif,image/webp,text/plain,text/javascript,text/typescript,text/css,text/html,application/json'

const WELCOME: ChatMessage = {
  id:      'welcome',
  role:    'assistant',
  content: 'MARCUS online. I can search the web, write & review code, generate full projects, find flights, translate, calculate, search YouTube, and remember your preferences. What do you need?',
}

// ── Code block sub-component ───────────────────────────────────────────────────

function CodeBlock({ lang, code }: { lang: string; code: string }) {
  const [copied, setCopied] = useState(false)

  // Parse "python [filename.py]" style lang tags
  const bracketMatch = lang.match(/^(\S+)\s+\[(.+)\]$/)
  const displayLang  = bracketMatch ? bracketMatch[1] : lang
  const filename     = bracketMatch ? bracketMatch[2] : null

  const copy = () => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <div className="mx-code-wrap">
      <div className="mx-code-head">
        <span className="mx-code-lang cat-num">{(filename ?? displayLang) || 'code'}</span>
        <button className="mx-code-copy cat-num" onClick={copy}>
          {copied ? '✓ COPIED' : 'COPY'}
        </button>
      </div>
      <pre className="mx-code-pre"><code>{code}</code></pre>
    </div>
  )
}

// ── Markdown renderer ──────────────────────────────────────────────────────────

function renderMarkdown(text: string): React.ReactNode[] {
  // Pre-process === file === sections to labeled code blocks
  const preProcessed = text.replace(
    /=== ([^\n=]+\.(\w+)) ===\n([\s\S]+?)(?=\n=== |$)/g,
    (_, filename: string, ext: string, content: string) => {
      const langMap: Record<string, string> = {
        py: 'python', js: 'javascript', ts: 'typescript', tsx: 'tsx', jsx: 'jsx',
        html: 'html', css: 'css', json: 'json', sh: 'bash', md: 'markdown',
        rs: 'rust', go: 'go', rb: 'ruby', php: 'php', java: 'java', cs: 'csharp',
        sql: 'sql', yaml: 'yaml', yml: 'yaml', toml: 'toml', env: 'bash',
      }
      const lang = langMap[ext.toLowerCase()] ?? ext
      return `\`\`\`${lang} [${filename}]\n${content.trimEnd()}\n\`\`\``
    }
  )

  const nodes: React.ReactNode[] = []
  const parts = preProcessed.split(/(```[\s\S]*?```)/g)

  parts.forEach((part, i) => {
    if (part.startsWith('```')) {
      const inner = part.slice(3)
      const nl    = inner.indexOf('\n')
      const lang  = nl >= 0 ? inner.slice(0, nl).trim() : ''
      const code  = (nl >= 0 ? inner.slice(nl + 1) : inner).replace(/```$/, '').trimEnd()
      nodes.push(<CodeBlock key={`cb-${i}`} lang={lang} code={code} />)
      return
    }

    // Inline processing (inline code, bold, line breaks)
    const segments = part.split(/(`.+?`)/g)
    const lineNodes: React.ReactNode[] = []

    segments.forEach((seg, j) => {
      if (seg.startsWith('`') && seg.endsWith('`') && seg.length > 2) {
        lineNodes.push(
          <code key={`ic-${i}-${j}`} className="mx-inline-code">{seg.slice(1, -1)}</code>
        )
        return
      }
      const lines = seg.split('\n')
      lines.forEach((line, k) => {
        if (k > 0) lineNodes.push(<br key={`br-${i}-${j}-${k}`} />)
        const boldParts = line.split(/(\*\*[^*]+\*\*)/g)
        boldParts.forEach((bp, l) => {
          if (bp.startsWith('**') && bp.endsWith('**')) {
            lineNodes.push(<strong key={`bd-${i}-${j}-${k}-${l}`}>{bp.slice(2, -2)}</strong>)
          } else if (bp) {
            lineNodes.push(<span key={`sp-${i}-${j}-${k}-${l}`}>{bp}</span>)
          }
        })
      })
    })

    if (lineNodes.length) nodes.push(<span key={`ln-${i}`}>{lineNodes}</span>)
  })

  return nodes
}

// ── Memory Panel ───────────────────────────────────────────────────────────────

function MemoryPanel({ onClose }: { onClose: () => void }) {
  const [memories, setMemories] = useState<MemoryItem[]>([])
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    fetch('/api/marcus/memory')
      .then(r => r.ok ? r.json() : { memories: [] })
      .then(d => setMemories(d.memories ?? []))
      .catch(() => setMemories([]))
      .finally(() => setLoading(false))
  }, [])

  const del = async (item: MemoryItem) => {
    setMemories(prev => prev.filter(m => m.id !== item.id))
    await fetch('/api/marcus/memory', {
      method:  'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ key: item.key }),
    }).catch(() => {})
  }

  const cats = ['identity', 'preferences', 'projects', 'relationships', 'notes'] as const

  return (
    <div className="mx-mem-panel">
      <div className="mx-mem-head">
        <span className="mx-mem-title cat-num">◎ MEMORY</span>
        <button className="mx-mem-close" onClick={onClose} aria-label="Close memory panel">✕</button>
      </div>
      <div className="mx-mem-body">
        {loading ? (
          <div className="mx-mem-empty"><span className="mx-spinner" /></div>
        ) : memories.length === 0 ? (
          <p className="mx-mem-empty cat-num">No memories yet.<br />Talk to MARCUS — he learns from context.</p>
        ) : (
          cats.map(cat => {
            const items = memories.filter(m => m.category === cat)
            if (!items.length) return null
            return (
              <div key={cat} className="mx-mem-cat">
                <span className="mx-mem-cat-lbl cat-num">{cat.toUpperCase()}</span>
                {items.map(m => (
                  <div key={m.id} className="mx-mem-row">
                    <div className="mx-mem-kv">
                      <span className="mx-mem-k">{m.key}</span>
                      <span className="mx-mem-v">{m.value}</span>
                    </div>
                    <button className="mx-mem-del" onClick={() => del(m)} aria-label="Delete memory">✕</button>
                  </div>
                ))}
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

// ── Main component ─────────────────────────────────────────────────────────────

export default function MarcusAI() {
  const [messages,     setMessages]     = useState<ChatMessage[]>([WELCOME])
  const [input,        setInput]        = useState('')
  const [loading,      setLoading]      = useState(false)
  const [toolStatus,   setToolStatus]   = useState<string | null>(null)
  const [toolSym,      setToolSym]      = useState('◈')
  const [listening,    setListening]    = useState(false)
  const [voiceSupport, setVoiceSupport] = useState(false)
  const [attachment,   setAttachment]   = useState<Attachment | null>(null)
  const [dragOver,     setDragOver]     = useState(false)
  const [showMemory,   setShowMemory]   = useState(false)

  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef  = useRef<HTMLTextAreaElement>(null)
  const fileRef   = useRef<HTMLInputElement>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognRef = useRef<any>(null)
  const abortRef  = useRef<AbortController | null>(null)

  useEffect(() => {
    setVoiceSupport(!!(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    ))
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, toolStatus])

  useEffect(() => {
    const el = inputRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = Math.min(el.scrollHeight, 140) + 'px'
  }, [input])

  // ── File processing ──────────────────────────────────────────────────────────

  const processFile = useCallback((file: File) => {
    if (!ACCEPTED.includes(file.type)) {
      alert('Unsupported file type. Accepted: images, text, code files, JSON.')
      return
    }
    const reader = new FileReader()
    reader.onload = (e) => {
      const result = e.target?.result as string
      if (file.type.startsWith('image/')) {
        setAttachment({ type: 'image', data: result.split(',')[1], mediaType: file.type, name: file.name, preview: result })
      } else {
        setAttachment({ type: 'text', data: result, mediaType: file.type, name: file.name })
      }
    }
    file.type.startsWith('image/') ? reader.readAsDataURL(file) : reader.readAsText(file)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) processFile(file)
  }, [processFile])

  // ── Build history ────────────────────────────────────────────────────────────

  const buildHistory = useCallback((msgs: ChatMessage[]) =>
    msgs
      .filter(m => m.id !== 'welcome' && !m.pending)
      .map(m => ({ role: m.role, content: [{ type: 'text' as const, text: m.content }] })),
  [])

  // ── Send ─────────────────────────────────────────────────────────────────────

  const send = useCallback(async (text: string) => {
    const hasText = text.trim().length > 0
    if (!hasText && !attachment) return
    if (loading) return

    const userMsg: ChatMessage = {
      id:      uid(),
      role:    'user',
      content: hasText ? text.trim() : (attachment!.type === 'image' ? '[Image attached]' : `[File: ${attachment!.name}]`),
      attachment: attachment
        ? { type: attachment.type, preview: attachment.preview, name: attachment.name }
        : undefined,
    }
    const pendingMsg: ChatMessage = { id: uid(), role: 'assistant', content: '', pending: true }

    setMessages(prev => [...prev, userMsg, pendingMsg])
    setInput('')
    setLoading(true)
    setToolStatus(null)

    let history = buildHistory([...messages, userMsg])

    // Inject text file content into last message
    if (attachment?.type === 'text' && history.length > 0) {
      const last = history[history.length - 1]
      history = [
        ...history.slice(0, -1),
        {
          ...last,
          content: [{
            type: 'text' as const,
            text: `${text.trim()}\n\n--- File: ${attachment.name} ---\n${attachment.data.slice(0, 8000)}`,
          }],
        },
      ]
    }

    const body: Record<string, unknown> = { messages: history }
    if (attachment?.type === 'image') {
      body.attachment = { type: 'image', data: attachment.data, mediaType: attachment.mediaType }
    }
    setAttachment(null)

    abortRef.current?.abort()
    const ctrl = new AbortController()
    abortRef.current = ctrl

    try {
      const res = await fetch('/api/marcus', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(body),
        signal:  ctrl.signal,
      })

      if (!res.ok || !res.body) throw new Error('API error')

      const reader  = res.body.getReader()
      const decoder = new TextDecoder()
      let   buffer  = ''
      let   accText = ''
      let   link:   { url: string; label: string } | undefined

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() ?? ''

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          const raw = line.slice(6).trim()
          if (!raw) continue
          let evt: SSEEvent
          try { evt = JSON.parse(raw) } catch { continue }

          switch (evt.type) {
            case 'tool_start': {
              const info = TOOL_INFO[evt.name!] ?? { label: evt.name!, sym: '◈' }
              setToolStatus(info.label)
              setToolSym(info.sym)
              break
            }
            case 'tool_end':
              setToolStatus(null)
              break
            case 'text':
              accText = evt.content ?? ''
              setMessages(prev => prev.map(m => m.pending ? { ...m, content: accText } : m))
              break
            case 'link':
              link = { url: evt.url!, label: evt.label! }
              break
            case 'done':
              setMessages(prev => prev.map(m =>
                m.pending ? { ...m, content: accText, pending: false, link } : m
              ))
              setToolStatus(null)
              break
            case 'error':
              setMessages(prev => prev.map(m =>
                m.pending ? { ...m, content: evt.message ?? 'Error.', pending: false } : m
              ))
              setToolStatus(null)
              break
          }
        }
      }
    } catch (e: unknown) {
      if ((e as Error)?.name === 'AbortError') return
      setMessages(prev => prev.map(m =>
        m.pending ? { ...m, content: 'Connection error. Try again.', pending: false } : m
      ))
    } finally {
      setLoading(false)
      setToolStatus(null)
      inputRef.current?.focus()
    }
  }, [loading, messages, attachment, buildHistory])

  // ── Voice ────────────────────────────────────────────────────────────────────

  const toggleVoice = () => {
    if (!voiceSupport) return
    if (listening) { recognRef.current?.stop(); setListening(false); return }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const r: any = new SR()
    r.lang = navigator.language || 'fr-FR'
    r.interimResults  = true
    r.maxAlternatives = 1
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    r.onresult = (e: any) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const t = Array.from(e.results).map((res: any) => res[0].transcript).join('')
      setInput(t)
      if (e.results[e.results.length - 1].isFinal) { setListening(false); send(t) }
    }
    r.onerror = () => setListening(false)
    r.onend   = () => setListening(false)
    recognRef.current = r
    r.start()
    setListening(true)
  }

  const clearChat = () => {
    abortRef.current?.abort()
    setMessages([WELCOME])
    setToolStatus(null)
    setLoading(false)
    setAttachment(null)
    inputRef.current?.focus()
  }

  // ── Render ───────────────────────────────────────────────────────────────────

  return (
    <>
      <div
        className={`mx-wrap ${dragOver ? 'mx-drag-active' : ''}`}
        onDrop={handleDrop}
        onDragOver={e => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
      >

        {/* Header */}
        <div className="mx-header">
          <div className="mx-header-left">
            <span className="mx-badge cat-num">CENTURION</span>
            <div className="mx-title-row">
              {/* Animated HUD rings */}
              <div className={`mx-hud ${loading ? 'mx-hud--on' : ''}`} aria-hidden="true">
                <div className="mx-hud-r mx-hud-r1" />
                <div className="mx-hud-r mx-hud-r2" />
                <div className="mx-hud-r mx-hud-r3" />
                <span className="mx-hud-core cat-num">M</span>
              </div>
              <div>
                <h1 className="mx-title">M A R C U S</h1>
                <p className="mx-sub cat-num">
                  {loading
                    ? (toolStatus ? `${toolSym} ${toolStatus.toUpperCase()}…` : '◈ PROCESSING…')
                    : 'AI ASSISTANT — ALWAYS ON'}
                </p>
              </div>
            </div>
          </div>
          <div className="mx-header-right">
            <button
              className={`mx-hdr-btn cat-num ${showMemory ? 'mx-hdr-btn--on' : ''}`}
              onClick={() => setShowMemory(v => !v)}
            >
              ◎ MEMORY
            </button>
            <button className="mx-hdr-btn cat-num" onClick={clearChat}>CLEAR</button>
          </div>
        </div>

        {/* Body: messages + optional memory sidebar */}
        <div className="mx-body">

          {/* Messages */}
          <div className="mx-messages">
            {messages.map(msg => (
              <div key={msg.id} className={`mx-msg mx-msg--${msg.role}`}>
                {msg.role === 'assistant' && <span className="mx-avatar cat-num">M</span>}
                <div className="mx-bubble">
                  {/* File attachment previews */}
                  {msg.attachment?.type === 'image' && msg.attachment.preview && (
                    <img src={msg.attachment.preview} alt={msg.attachment.name} className="mx-img-prev" />
                  )}
                  {msg.attachment?.type === 'text' && (
                    <span className="mx-file-badge cat-num">📄 {msg.attachment.name}</span>
                  )}
                  {/* Message content */}
                  {msg.pending && !msg.content ? (
                    <span className="mx-dots"><span /><span /><span /></span>
                  ) : (
                    <div className="mx-text">{renderMarkdown(msg.content)}</div>
                  )}
                  {/* Embedded link */}
                  {msg.link && (
                    <a
                      href={msg.link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mx-link cat-num"
                    >
                      ↗ {msg.link.label}
                    </a>
                  )}
                </div>
              </div>
            ))}

            {/* Tool status indicator */}
            {toolStatus && (
              <div className="mx-tool-row cat-num">
                <span className="mx-spinner" />
                <span className="mx-tool-sym">{toolSym}</span>
                {toolStatus}…
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Memory panel sidebar */}
          {showMemory && <MemoryPanel onClose={() => setShowMemory(false)} />}
        </div>

        {/* Attachment preview bar */}
        {attachment && (
          <div className="mx-attach-bar">
            {attachment.preview && (
              <img src={attachment.preview} alt={attachment.name} className="mx-attach-thumb" />
            )}
            <span className="mx-attach-name cat-num">
              {attachment.type === 'text' ? '📄 ' : '🖼 '}{attachment.name}
            </span>
            <button className="mx-attach-rm" onClick={() => setAttachment(null)} aria-label="Remove attachment">✕</button>
          </div>
        )}

        {/* Input row */}
        <div className="mx-input-row">
          <input
            ref={fileRef}
            type="file"
            accept={ACCEPTED}
            className="mx-file-input"
            onChange={e => { const f = e.target.files?.[0]; if (f) processFile(f); e.target.value = '' }}
            aria-hidden="true"
          />
          <button
            className="mx-btn-icon"
            onClick={() => fileRef.current?.click()}
            title="Attach image or file"
            disabled={loading}
            aria-label="Attach file"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
            </svg>
          </button>

          <textarea
            ref={inputRef}
            className="mx-input"
            placeholder="Ask MARCUS anything…"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input) } }}
            rows={1}
            disabled={loading}
          />

          {voiceSupport && (
            <button
              className={`mx-btn-icon ${listening ? 'mx-btn-icon--active' : ''}`}
              onClick={toggleVoice}
              title={listening ? 'Stop listening' : 'Voice input'}
              disabled={loading && !listening}
              aria-label="Voice input"
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                <line x1="12" y1="19" x2="12" y2="23" />
                <line x1="8"  y1="23" x2="16" y2="23" />
              </svg>
            </button>
          )}

          <button
            className="mx-send-btn cat-num"
            onClick={() => send(input)}
            disabled={loading || (!input.trim() && !attachment)}
          >
            {loading ? <span className="mx-spinner mx-spinner--sm" /> : 'SEND'}
          </button>
        </div>

        {/* Drag overlay */}
        {dragOver && (
          <div className="mx-drag-overlay cat-num">
            ↓ DROP FILE HERE
          </div>
        )}

        {/* Footer hint */}
        <p className="mx-hint cat-num">
          ENTER send · SHIFT+ENTER newline{voiceSupport ? ' · mic voice' : ''} · drag & drop files/images
        </p>
      </div>

      <style>{`
        /* ── Layout ─────────────────────────────────────────────────────── */
        .mx-wrap {
          min-height: calc(100vh - var(--nav-h, 64px) - 1px);
          display: flex;
          flex-direction: column;
          background: var(--bg);
          position: relative;
        }

        /* ── Header ─────────────────────────────────────────────────────── */
        .mx-header {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          padding: 48px var(--page-px, 40px) 28px;
          border-bottom: 1px solid var(--border);
          background: radial-gradient(ellipse 80% 200% at 50% -60%, rgba(196,150,58,.08) 0%, transparent 65%);
          gap: 20px;
          flex-wrap: wrap;
        }
        .mx-header-left  { display: flex; flex-direction: column; gap: 8px; }
        .mx-header-right { display: flex; gap: 8px; align-items: center; flex-shrink: 0; }

        .mx-badge {
          display: inline-block;
          background: rgba(196,150,58,.08);
          border: 1px solid rgba(196,150,58,.22);
          border-radius: 100px;
          padding: 3px 12px;
          color: var(--gold2);
          font-size: 10px;
          letter-spacing: .12em;
          width: fit-content;
        }

        .mx-title-row {
          display: flex;
          align-items: center;
          gap: 18px;
        }

        .mx-title {
          font-family: var(--H);
          font-size: clamp(36px, 6vw, 76px);
          font-weight: 900;
          letter-spacing: .18em;
          line-height: 1;
          background: linear-gradient(135deg, var(--gold2) 0%, var(--gold3) 50%, var(--gold) 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin: 0;
        }
        .mx-sub {
          opacity: .45;
          margin: 4px 0 0;
          font-size: 11px;
          letter-spacing: .1em;
          transition: opacity .2s;
        }

        /* Header buttons */
        .mx-hdr-btn {
          background: none;
          border: 1px solid var(--border);
          color: var(--muted);
          padding: 7px 14px;
          border-radius: 8px;
          cursor: pointer;
          font-size: 11px;
          letter-spacing: .1em;
          transition: border-color .2s, color .2s, background .2s;
        }
        .mx-hdr-btn:hover { border-color: var(--border2); color: var(--fg); }
        .mx-hdr-btn--on {
          border-color: rgba(196,150,58,.45);
          background: rgba(196,150,58,.08);
          color: var(--gold2);
        }

        /* ── HUD visualization ──────────────────────────────────────────── */
        .mx-hud {
          position: relative;
          width: 64px;
          height: 64px;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .mx-hud-r {
          position: absolute;
          border-radius: 50%;
          border: 1px solid rgba(196,150,58,.18);
          transition: border-color .4s;
        }
        .mx-hud-r1 { width: 40px; height: 40px; }
        .mx-hud-r2 { width: 56px; height: 56px; }
        .mx-hud-r3 { width: 72px; height: 72px; }

        .mx-hud--on .mx-hud-r1 {
          border-color: rgba(196,150,58,.7);
          animation: mx-pulse 1.6s ease-in-out infinite;
        }
        .mx-hud--on .mx-hud-r2 {
          border-color: rgba(196,150,58,.45);
          animation: mx-pulse 1.6s ease-in-out infinite .25s;
        }
        .mx-hud--on .mx-hud-r3 {
          border-color: rgba(196,150,58,.25);
          animation: mx-pulse 1.6s ease-in-out infinite .5s;
        }
        @keyframes mx-pulse {
          0%, 100% { opacity: .4; transform: scale(.94); }
          50%       { opacity: 1;  transform: scale(1.06); }
        }

        .mx-hud-core {
          position: relative;
          z-index: 1;
          font-size: 18px;
          font-weight: 700;
          color: var(--gold2);
          letter-spacing: .04em;
        }

        /* ── Body ───────────────────────────────────────────────────────── */
        .mx-body {
          flex: 1;
          display: flex;
          overflow: hidden;
          min-height: 0;
        }

        /* ── Messages ───────────────────────────────────────────────────── */
        .mx-messages {
          flex: 1;
          overflow-y: auto;
          padding: 28px var(--page-px, 40px) 16px;
          display: flex;
          flex-direction: column;
          gap: 20px;
          scroll-behavior: smooth;
          min-width: 0;
        }

        .mx-msg { display: flex; gap: 14px; align-items: flex-start; }
        .mx-msg--user { flex-direction: row-reverse; }

        .mx-avatar {
          width: 32px; height: 32px;
          border-radius: 50%;
          background: rgba(196,150,58,.1);
          border: 1px solid rgba(196,150,58,.25);
          display: flex; align-items: center; justify-content: center;
          color: var(--gold2); font-size: 13px;
          flex-shrink: 0; font-family: var(--MONO);
        }

        .mx-bubble {
          max-width: min(680px, 82%);
          display: flex; flex-direction: column; gap: 8px;
        }
        .mx-msg--user .mx-bubble { align-items: flex-end; }

        .mx-text {
          background: var(--bg2);
          border: 1px solid var(--border);
          border-radius: 4px 14px 14px 14px;
          padding: 12px 16px;
          font-size: 14px;
          line-height: 1.75;
          color: var(--fg2);
          white-space: pre-wrap;
          word-break: break-word;
        }
        .mx-msg--user .mx-text {
          background: rgba(196,150,58,.1);
          border-color: rgba(196,150,58,.22);
          color: var(--fg);
          border-radius: 14px 14px 4px 14px;
        }

        /* Inline code */
        .mx-inline-code {
          background: rgba(196,150,58,.1);
          border: 1px solid rgba(196,150,58,.2);
          border-radius: 4px;
          padding: 1px 6px;
          font-family: var(--MONO);
          font-size: .88em;
          color: var(--gold2);
        }

        /* Code block */
        .mx-code-wrap {
          border: 1px solid var(--border);
          border-radius: 10px;
          overflow: hidden;
          background: var(--bg1);
          width: 100%;
        }
        .mx-code-head {
          display: flex; justify-content: space-between; align-items: center;
          padding: 8px 14px;
          border-bottom: 1px solid var(--border);
          background: rgba(196,150,58,.04);
        }
        .mx-code-lang { font-size: 11px; letter-spacing: .08em; opacity: .6; }
        .mx-code-copy {
          background: none; border: 1px solid var(--border); border-radius: 4px;
          padding: 3px 10px; font-size: 10px; letter-spacing: .08em;
          color: var(--muted); cursor: pointer;
          transition: border-color .2s, color .2s;
        }
        .mx-code-copy:hover { border-color: rgba(196,150,58,.4); color: var(--gold2); }
        .mx-code-pre {
          margin: 0; padding: 16px;
          font-family: var(--MONO);
          font-size: 13px;
          line-height: 1.7;
          overflow-x: auto;
          color: var(--fg2);
          background: transparent;
        }
        .mx-code-pre code { font-family: inherit; }

        /* Image preview in message */
        .mx-img-prev {
          max-width: 280px; max-height: 200px;
          border-radius: 10px;
          border: 1px solid var(--border);
          object-fit: cover;
        }
        .mx-file-badge {
          font-size: 11px; letter-spacing: .06em;
          background: rgba(196,150,58,.07);
          border: 1px solid rgba(196,150,58,.2);
          border-radius: 6px; padding: 4px 10px;
          color: var(--gold); width: fit-content;
        }

        /* Link chip */
        .mx-link {
          display: inline-flex; align-items: center; gap: 6px;
          color: var(--gold2); font-size: 12px; text-decoration: none;
          border: 1px solid rgba(196,150,58,.28); border-radius: 8px; padding: 6px 12px;
          transition: background .2s, border-color .2s; width: fit-content;
        }
        .mx-link:hover { background: rgba(196,150,58,.08); border-color: rgba(196,150,58,.5); }

        /* Typing dots */
        .mx-dots {
          display: flex; align-items: center; gap: 5px;
          padding: 14px 18px;
          background: var(--bg2); border: 1px solid var(--border);
          border-radius: 4px 14px 14px 14px;
        }
        .mx-dots span {
          width: 6px; height: 6px; border-radius: 50%;
          background: var(--gold);
          animation: mx-blink 1.2s ease-in-out infinite;
        }
        .mx-dots span:nth-child(2) { animation-delay: .2s; }
        .mx-dots span:nth-child(3) { animation-delay: .4s; }
        @keyframes mx-blink {
          0%, 80%, 100% { opacity: .2; transform: scale(.8); }
          40%            { opacity: 1;  transform: scale(1);  }
        }

        /* Tool status */
        .mx-tool-row {
          display: flex; align-items: center; gap: 9px;
          padding-left: 46px; color: var(--gold); font-size: 11px;
          opacity: .7; letter-spacing: .08em;
        }
        .mx-tool-sym { opacity: .8; }

        /* Spinner */
        .mx-spinner {
          display: inline-block; width: 14px; height: 14px;
          border: 1.5px solid rgba(196,150,58,.22);
          border-top-color: var(--gold2); border-radius: 50%;
          animation: mx-spin .65s linear infinite; flex-shrink: 0;
        }
        .mx-spinner--sm { width: 12px; height: 12px; }
        @keyframes mx-spin { to { transform: rotate(360deg); } }

        /* ── Memory panel ────────────────────────────────────────────────── */
        .mx-mem-panel {
          width: 280px;
          flex-shrink: 0;
          border-left: 1px solid var(--border);
          background: var(--bg1);
          display: flex; flex-direction: column;
          overflow: hidden;
        }
        .mx-mem-head {
          display: flex; justify-content: space-between; align-items: center;
          padding: 16px 18px 14px;
          border-bottom: 1px solid var(--border);
        }
        .mx-mem-title { font-size: 12px; letter-spacing: .12em; color: var(--gold2); }
        .mx-mem-close {
          background: none; border: none; color: var(--muted);
          cursor: pointer; font-size: 14px;
          transition: color .2s; padding: 4px;
        }
        .mx-mem-close:hover { color: var(--fg); }
        .mx-mem-body { flex: 1; overflow-y: auto; padding: 12px; display: flex; flex-direction: column; gap: 12px; }
        .mx-mem-empty { color: var(--muted); font-size: 12px; line-height: 1.6; text-align: center; padding: 20px 8px; }
        .mx-mem-cat { display: flex; flex-direction: column; gap: 6px; }
        .mx-mem-cat-lbl { font-size: 9px; letter-spacing: .15em; color: var(--gold); opacity: .6; padding: 0 2px; }
        .mx-mem-row {
          display: flex; align-items: flex-start; gap: 8px;
          background: var(--bg2); border: 1px solid var(--border);
          border-radius: 8px; padding: 8px 10px;
        }
        .mx-mem-kv { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
        .mx-mem-k { font-size: 10px; color: var(--gold2); letter-spacing: .06em; }
        .mx-mem-v { font-size: 12px; color: var(--fg2); line-height: 1.4; word-break: break-word; }
        .mx-mem-del {
          background: none; border: none; color: var(--muted); cursor: pointer;
          font-size: 11px; padding: 2px 4px; flex-shrink: 0;
          transition: color .2s;
        }
        .mx-mem-del:hover { color: #f06060; }

        /* ── Attachment preview bar ──────────────────────────────────────── */
        .mx-attach-bar {
          display: flex; align-items: center; gap: 10px;
          padding: 8px var(--page-px, 40px);
          border-top: 1px solid var(--border);
          background: var(--bg1);
        }
        .mx-attach-thumb {
          width: 40px; height: 40px; border-radius: 6px;
          object-fit: cover; border: 1px solid var(--border); flex-shrink: 0;
        }
        .mx-attach-name { font-size: 12px; flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .mx-attach-rm {
          background: none; border: 1px solid var(--border); border-radius: 6px;
          color: var(--muted); cursor: pointer; padding: 4px 8px; font-size: 12px;
          transition: border-color .2s, color .2s; flex-shrink: 0;
        }
        .mx-attach-rm:hover { border-color: #f06060; color: #f06060; }

        /* ── Input area ──────────────────────────────────────────────────── */
        .mx-file-input { display: none; }

        .mx-input-row {
          display: flex; align-items: flex-end; gap: 10px;
          padding: 14px var(--page-px, 40px);
          border-top: 1px solid var(--border);
          background: var(--bg1);
        }
        .mx-input {
          flex: 1;
          background: var(--bg2); border: 1px solid var(--border);
          border-radius: 12px; color: var(--fg);
          font-family: var(--B); font-size: 14px; line-height: 1.6;
          padding: 11px 15px; resize: none; outline: none;
          transition: border-color .2s, background .2s;
          min-height: 44px; max-height: 140px;
        }
        .mx-input::placeholder { color: var(--muted); }
        .mx-input:focus { border-color: rgba(196,150,58,.35); background: var(--bg3); }
        .mx-input:disabled { opacity: .5; cursor: not-allowed; }

        .mx-btn-icon {
          width: 44px; height: 44px; border-radius: 10px;
          border: 1px solid var(--border); background: var(--bg2);
          color: var(--muted); display: flex; align-items: center; justify-content: center;
          cursor: pointer; transition: border-color .2s, color .2s, background .2s; flex-shrink: 0;
        }
        .mx-btn-icon:hover { border-color: var(--border2); color: var(--fg); }
        .mx-btn-icon--active {
          border-color: rgba(196,150,58,.5); background: rgba(196,150,58,.1); color: var(--gold2);
          animation: mx-ring 1.8s ease-in-out infinite;
        }
        @keyframes mx-ring {
          0%, 100% { box-shadow: 0 0 0 0 rgba(196,150,58,0); }
          50%       { box-shadow: 0 0 0 5px rgba(196,150,58,.15); }
        }
        .mx-btn-icon:disabled { opacity: .4; cursor: not-allowed; }

        .mx-send-btn {
          height: 44px; padding: 0 22px; border-radius: 10px;
          background: var(--gold); border: none; color: #000;
          font-size: 12px; letter-spacing: .1em; font-weight: 700;
          cursor: pointer; display: flex; align-items: center; justify-content: center;
          min-width: 74px; transition: background .2s, opacity .2s; flex-shrink: 0;
        }
        .mx-send-btn:hover:not(:disabled) { background: var(--gold2); }
        .mx-send-btn:disabled { opacity: .4; cursor: not-allowed; }

        /* ── Drag overlay ────────────────────────────────────────────────── */
        .mx-drag-active { outline: 2px dashed rgba(196,150,58,.4); outline-offset: -4px; }
        .mx-drag-overlay {
          position: absolute; inset: 0;
          background: rgba(0,0,0,.72);
          display: flex; align-items: center; justify-content: center;
          font-size: 18px; letter-spacing: .2em;
          color: var(--gold2); pointer-events: none;
          border: 2px dashed rgba(196,150,58,.5);
          z-index: 20;
        }

        /* ── Hint ────────────────────────────────────────────────────────── */
        .mx-hint {
          text-align: center; padding: 8px var(--page-px, 40px) 14px;
          font-size: 10px; opacity: .28; background: var(--bg1); letter-spacing: .06em;
        }

        /* ── Responsive ──────────────────────────────────────────────────── */
        @media (max-width: 900px) {
          .mx-mem-panel { display: none; }
        }
        @media (max-width: 768px) {
          .mx-header   { padding: 36px 20px 22px; }
          .mx-messages { padding: 20px 20px 12px; }
          .mx-input-row { padding: 12px 20px; }
          .mx-attach-bar { padding: 8px 20px; }
          .mx-hint  { padding: 8px 20px 12px; }
          .mx-title { letter-spacing: .1em; }
        }
        @media (max-width: 480px) {
          .mx-title { font-size: 32px; }
          .mx-bubble { max-width: 92%; }
          .mx-hud   { display: none; }
        }
      `}</style>
    </>
  )
}
