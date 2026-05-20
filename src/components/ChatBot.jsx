import React, { useState, useEffect, useRef } from 'react'

// ── CONFIG ── Replace with your Groq API key
const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY
const GROQ_MODEL   = 'llama-3.1-8b-instant'

const SYSTEM_PROMPT = `You are CodeBot, a helpful virtual assistant for CodeHub — a developer platform that works like GitHub. 
CodeHub supports these git-like CLI commands: init, add, commit, push, pull, and revert.
You help users with:
- How to use CodeHub commands (init, add, commit, push, pull, revert)
- Creating and managing repositories
- Understanding public vs private repos
- Managing issues on repositories
- User authentication (signup, login, profile)
- General coding and version control questions

Keep responses concise, friendly, and developer-focused. Use code snippets when relevant.
Format CLI commands like: \`codehub init\`, \`codehub add <file>\`, \`codehub commit "message"\`, \`codehub push\`, \`codehub pull\`, \`codehub revert <commitID>\`
When you don't know something specific to CodeHub, give general git/developer advice.`

const QUICK_QUESTIONS = [
  'How do I create a repo?',
  'How does commit work?',
  'What is push vs pull?',
  'How do I revert a commit?',
  'How to make repo private?',
  'How to manage issues?',
]

/* ── Icons ── */
const BotIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
    <rect x="2" y="2" width="20" height="20" rx="4" stroke="currentColor" strokeWidth="1.5"/>
    <path d="M8 9l-3 3 3 3M16 9l3 3-3 3M13 7l-2 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
)
const SendIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="22" y1="2" x2="11" y2="13"/>
    <polygon points="22 2 15 22 11 13 2 9 22 2"/>
  </svg>
)
const XIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M18 6 6 18M6 6l12 12"/>
  </svg>
)
const MinimizeIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>
  </svg>
)
const CopyIcon = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
  </svg>
)
const ChevronDown = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="m6 9 6 6 6-6"/>
  </svg>
)

/* ── Helpers ── */
function parseMarkdown(text) {
  // Bold
  text = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
  // Inline code
  text = text.replace(/`([^`\n]+)`/g, '<code style="background:rgba(57,211,83,0.12);color:#39d353;padding:2px 5px;border-radius:3px;font-family:\'JetBrains Mono\',monospace;font-size:12px">$1</code>')
  // Code blocks
  text = text.replace(/```[\w]*\n?([\s\S]*?)```/g, '<pre style="background:#0d1117;border:1px solid rgba(255,255,255,0.07);border-radius:6px;padding:10px 12px;overflow-x:auto;margin:6px 0;font-family:\'JetBrains Mono\',monospace;font-size:11px;color:#c9d1d9;line-height:1.6">$1</pre>')
  // Line breaks
  text = text.replace(/\n/g, '<br/>')
  return text
}

function TypingDots() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '10px 12px' }}>
      {[0, 1, 2].map(i => (
        <span key={i} style={{
          width: '6px', height: '6px', borderRadius: '50%',
          background: 'var(--text-3, #484f58)',
          animation: `dotBounce 1.2s ${i * 0.2}s ease-in-out infinite`,
          display: 'inline-block',
        }} />
      ))}
    </div>
  )
}

/* ── Main Component ── */
const CodeHubChatbot = () => {
  const [isOpen, setIsOpen]         = useState(false)
  const [isMinimized, setIsMin]     = useState(false)
  const [messages, setMessages]     = useState([
    {
      role: 'assistant',
      content: "👋 Hey! I'm **CodeBot**, your CodeHub assistant.\n\nI can help you with:\n- Using CLI commands (init, add, commit, push, pull, revert)\n- Managing repositories and issues\n- Account and profile questions\n\nWhat can I help you with today?",
      id: 'welcome',
    }
  ])
  const [input, setInput]           = useState('')
  const [loading, setLoading]       = useState(false)
  const [unread, setUnread]         = useState(0)
  const [showQuick, setShowQuick]   = useState(true)
  const [copiedId, setCopiedId]     = useState(null)
  const [error, setError]           = useState(null)
  const messagesEndRef              = useRef(null)
  const inputRef                    = useRef(null)
  const chatHistory                 = useRef([]) // for Groq context

  useEffect(() => {
    if (isOpen) {
      setUnread(0)
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }, [isOpen])

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, loading])

  const sendMessage = async (text) => {
    const userText = (text || input).trim()
    if (!userText || loading) return

    setInput('')
    setError(null)
    setShowQuick(false)

    const userMsg = { role: 'user', content: userText, id: Date.now() }
    setMessages(prev => [...prev, userMsg])

    // Build Groq context
    chatHistory.current = [...chatHistory.current, { role: 'user', content: userText }]
    if (chatHistory.current.length > 20) chatHistory.current = chatHistory.current.slice(-20)

    setLoading(true)
    if (!isOpen) setUnread(p => p + 1)

    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: GROQ_MODEL,
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            ...chatHistory.current,
          ],
          max_tokens: 500,
          temperature: 0.7,
        }),
      })

      if (!response.ok) {
        const err = await response.json()
        throw new Error(err.error?.message || `API error ${response.status}`)
      }

      const data = await response.json()
      const assistantText = data.choices?.[0]?.message?.content || "I couldn't get a response. Please try again."

      chatHistory.current = [...chatHistory.current, { role: 'assistant', content: assistantText }]
      setMessages(prev => [...prev, { role: 'assistant', content: assistantText, id: Date.now() }])
    } catch (err) {
      setError(err.message)
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `⚠️ Error: ${err.message}\n\nMake sure your Groq API key is set correctly in \`CodeHubChatbot.jsx\`.`,
        id: Date.now(), isError: true,
      }])
    } finally {
      setLoading(false)
    }
  }

  const copyMessage = (content, id) => {
    navigator.clipboard.writeText(content)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 1500)
  }

  const clearChat = () => {
    chatHistory.current = []
    setMessages([{
      role: 'assistant',
      content: "Chat cleared! How can I help you with CodeHub?",
      id: 'reset',
    }])
    setShowQuick(true)
  }

  return (
    <>
      <style>{`
        @keyframes dotBounce {
          0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
          40% { transform: translateY(-5px); opacity: 1; }
        }
        @keyframes chatSlideUp {
          from { opacity: 0; transform: translateY(16px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes badgePop {
          0%   { transform: scale(0); }
          70%  { transform: scale(1.2); }
          100% { transform: scale(1); }
        }
        @keyframes buttonPulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(57,211,83,0.4); }
          50%       { box-shadow: 0 0 0 8px rgba(57,211,83,0); }
        }
        .chat-input:focus { outline: none; border-color: rgba(57,211,83,0.4) !important; }
        .quick-btn:hover  { background: rgba(57,211,83,0.12) !important; border-color: rgba(57,211,83,0.4) !important; color: #39d353 !important; }
        .msg-copy:hover   { opacity: 1 !important; }
        .chat-scroll::-webkit-scrollbar { width: 4px; }
        .chat-scroll::-webkit-scrollbar-track { background: transparent; }
        .chat-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 2px; }
      `}</style>

      {/* ── Floating Button ── */}
      <div style={{ position: 'fixed', bottom: '28px', right: '28px', zIndex: 9999 }}>
        {!isOpen && (
          <button
            onClick={() => { setIsOpen(true); setUnread(0); }}
            title="Open CodeBot"
            style={{
              width: '58px', height: '58px', borderRadius: '50%',
              background: 'linear-gradient(135deg, #1a7f37, #39d353)',
              border: 'none', cursor: 'pointer', display: 'flex',
              alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 20px rgba(57,211,83,0.35)',
              animation: 'buttonPulse 2.5s ease-in-out infinite',
              transition: 'transform 0.2s',
              color: '#fff',
            }}
            onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.08)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
          >
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
              <rect x="2" y="2" width="20" height="20" rx="4" stroke="white" strokeWidth="1.5"/>
              <path d="M8 9l-3 3 3 3M16 9l3 3-3 3M13 7l-2 10" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            {unread > 0 && (
              <div style={{
                position: 'absolute', top: '-4px', right: '-4px',
                width: '20px', height: '20px', borderRadius: '50%',
                background: '#f85149', color: '#fff', fontSize: '11px',
                fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center',
                animation: 'badgePop 0.3s ease',
                fontFamily: "'JetBrains Mono', monospace",
              }}>{unread}</div>
            )}
          </button>
        )}

        {/* ── Chat Window ── */}
        {isOpen && (
          <div style={{
            position: 'absolute', bottom: 0, right: 0,
            width: '360px',
            height: isMinimized ? 'auto' : '520px',
            background: '#0f1014',
            border: '1px solid rgba(255,255,255,0.09)',
            borderRadius: '16px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.7), 0 0 0 1px rgba(57,211,83,0.05)',
            display: 'flex', flexDirection: 'column',
            overflow: 'hidden',
            animation: 'chatSlideUp 0.25s ease',
            fontFamily: "'Inter', system-ui, sans-serif",
          }}>

            {/* Header */}
            <div style={{
              background: 'linear-gradient(135deg, #0e2a14 0%, #0a1a0e 100%)',
              borderBottom: '1px solid rgba(57,211,83,0.15)',
              padding: '14px 16px',
              display: 'flex', alignItems: 'center', gap: '10px',
              flexShrink: 0,
            }}>
              {/* Bot avatar */}
              <div style={{
                width: '36px', height: '36px', borderRadius: '50%',
                background: 'linear-gradient(135deg, #1a7f37, #39d353)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0, color: '#fff',
              }}>
                <BotIcon />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontSize: '14px', fontWeight: 700, color: '#fff', fontFamily: "'JetBrains Mono', monospace" }}>
                    Code<span style={{ color: '#39d353' }}>Bot</span>
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#39d353', boxShadow: '0 0 6px #39d353' }} />
                    <span style={{ fontSize: '10px', color: '#39d353', fontFamily: "'JetBrains Mono', monospace" }}>online</span>
                  </span>
                </div>
                <div style={{ fontSize: '11px', color: 'rgba(57,211,83,0.6)' }}>Your CodeHub assistant</div>
              </div>
              {/* Controls */}
              <div style={{ display: 'flex', gap: '4px' }}>
                <HeaderBtn title="Clear chat" onClick={clearChat}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/></svg>
                </HeaderBtn>
                <HeaderBtn title={isMinimized ? 'Expand' : 'Minimize'} onClick={() => setIsMin(p => !p)}>
                  <ChevronDown />
                </HeaderBtn>
                <HeaderBtn title="Close" onClick={() => setIsOpen(false)} danger>
                  <XIcon />
                </HeaderBtn>
              </div>
            </div>

            {!isMinimized && (
              <>
                {/* Messages */}
                <div
                  className="chat-scroll"
                  style={{
                    flex: 1, overflowY: 'auto', padding: '16px 12px',
                    display: 'flex', flexDirection: 'column', gap: '12px',
                  }}
                >
                  {messages.map((msg, idx) => (
                    <div key={msg.id || idx} style={{
                      display: 'flex', flexDirection: 'column',
                      alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start',
                      gap: '4px',
                    }}>
                      {/* Label */}
                      <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.25)', fontFamily: "'JetBrains Mono', monospace", paddingInline: '4px' }}>
                        {msg.role === 'user' ? 'You' : 'CodeBot'}
                      </span>

                      <div style={{ position: 'relative', maxWidth: '88%', display: 'flex', alignItems: 'flex-start', gap: '4px' }}>
                        {/* Bot avatar on left */}
                        {msg.role === 'assistant' && (
                          <div style={{
                            width: '22px', height: '22px', borderRadius: '50%', flexShrink: 0,
                            background: 'linear-gradient(135deg, #1a7f37, #39d353)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            marginTop: '2px',
                          }}>
                            <svg width="11" height="11" viewBox="0 0 24 24" fill="none">
                              <rect x="2" y="2" width="20" height="20" rx="4" stroke="white" strokeWidth="2"/>
                              <path d="M8 9l-3 3 3 3M16 9l3 3-3 3M13 7l-2 10" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                            </svg>
                          </div>
                        )}

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', maxWidth: '100%' }}>
                          <div
                            style={{
                              padding: '10px 13px',
                              borderRadius: msg.role === 'user' ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
                              background: msg.role === 'user'
                                ? 'linear-gradient(135deg, #1a7f37, #0e4d22)'
                                : msg.isError ? 'rgba(248,81,73,0.08)' : '#16181f',
                              border: msg.role === 'user'
                                ? '1px solid rgba(57,211,83,0.3)'
                                : msg.isError ? '1px solid rgba(248,81,73,0.2)' : '1px solid rgba(255,255,255,0.07)',
                              color: '#c9d1d9',
                              fontSize: '13px',
                              lineHeight: 1.6,
                              wordBreak: 'break-word',
                            }}
                            dangerouslySetInnerHTML={{ __html: parseMarkdown(msg.content) }}
                          />

                          {/* Copy button for bot messages */}
                          {msg.role === 'assistant' && (
                            <button
                              className="msg-copy"
                              onClick={() => copyMessage(msg.content, msg.id)}
                              style={{
                                background: 'none', border: 'none', cursor: 'pointer',
                                color: 'rgba(255,255,255,0.25)', fontSize: '10px',
                                display: 'flex', alignItems: 'center', gap: '3px',
                                padding: '2px 4px', borderRadius: '3px',
                                opacity: 0.6, transition: 'opacity 0.15s',
                                alignSelf: 'flex-start',
                              }}
                            >
                              <CopyIcon /> {copiedId === msg.id ? 'Copied!' : 'Copy'}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Typing indicator */}
                  {loading && (
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '4px' }}>
                      <div style={{
                        width: '22px', height: '22px', borderRadius: '50%', flexShrink: 0,
                        background: 'linear-gradient(135deg, #1a7f37, #39d353)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        marginTop: '2px',
                      }}>
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none">
                          <rect x="2" y="2" width="20" height="20" rx="4" stroke="white" strokeWidth="2"/>
                          <path d="M8 9l-3 3 3 3M16 9l3 3-3 3M13 7l-2 10" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                        </svg>
                      </div>
                      <div style={{
                        background: '#16181f', border: '1px solid rgba(255,255,255,0.07)',
                        borderRadius: '14px 14px 14px 4px',
                      }}>
                        <TypingDots />
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Quick questions */}
                {showQuick && messages.length <= 2 && (
                  <div style={{
                    padding: '0 12px 10px',
                    display: 'flex', flexWrap: 'wrap', gap: '6px',
                  }}>
                    {QUICK_QUESTIONS.map(q => (
                      <button
                        key={q}
                        className="quick-btn"
                        onClick={() => sendMessage(q)}
                        style={{
                          padding: '5px 10px', fontSize: '11px', cursor: 'pointer',
                          background: 'rgba(57,211,83,0.05)',
                          border: '1px solid rgba(57,211,83,0.2)',
                          borderRadius: '20px', color: 'rgba(57,211,83,0.8)',
                          transition: 'all 0.15s', fontFamily: "'JetBrains Mono', monospace",
                        }}
                      >{q}</button>
                    ))}
                  </div>
                )}

                {/* Input */}
                <div style={{
                  padding: '10px 12px', borderTop: '1px solid rgba(255,255,255,0.07)',
                  display: 'flex', gap: '8px', alignItems: 'flex-end',
                  background: '#0a0b0e', flexShrink: 0,
                }}>
                  <textarea
                    ref={inputRef}
                    className="chat-input"
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
                    }}
                    placeholder="Ask CodeBot anything..."
                    rows={1}
                    style={{
                      flex: 1, background: '#16181f',
                      border: '1px solid rgba(255,255,255,0.09)',
                      borderRadius: '10px', color: '#c9d1d9',
                      fontSize: '13px', padding: '9px 12px',
                      outline: 'none', resize: 'none',
                      fontFamily: "'Inter', sans-serif",
                      lineHeight: 1.5, maxHeight: '80px', overflowY: 'auto',
                      transition: 'border-color 0.2s',
                    }}
                  />
                  <button
                    onClick={() => sendMessage()}
                    disabled={!input.trim() || loading}
                    style={{
                      width: '36px', height: '36px', borderRadius: '10px',
                      background: input.trim() && !loading ? 'linear-gradient(135deg, #1a7f37, #39d353)' : '#16181f',
                      border: `1px solid ${input.trim() && !loading ? 'rgba(57,211,83,0.4)' : 'rgba(255,255,255,0.07)'}`,
                      color: input.trim() && !loading ? '#fff' : 'rgba(255,255,255,0.2)',
                      cursor: input.trim() && !loading ? 'pointer' : 'not-allowed',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      transition: 'all 0.2s', flexShrink: 0,
                    }}
                  >
                    {loading
                      ? <span style={{ width: '12px', height: '12px', border: '2px solid rgba(255,255,255,0.2)', borderTopColor: '#39d353', borderRadius: '50%', display: 'inline-block', animation: 'dotBounce 0.8s linear infinite' }} />
                      : <SendIcon />
                    }
                  </button>
                </div>

                {/* Footer */}
                <div style={{
                  padding: '6px 12px',
                  textAlign: 'center', fontSize: '10px',
                  color: 'rgba(255,255,255,0.2)',
                  background: '#0a0b0e', flexShrink: 0,
                  fontFamily: "'JetBrains Mono', monospace",
                }}>
                  Powered by <span style={{ color: 'rgba(57,211,83,0.5)' }}>Groq</span> · CodeHub AI
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </>
  )
}

const HeaderBtn = ({ children, onClick, title, danger }) => (
  <button onClick={onClick} title={title} style={{
    width: '26px', height: '26px', borderRadius: '6px', border: 'none',
    background: 'transparent', color: danger ? 'rgba(248,81,73,0.7)' : 'rgba(255,255,255,0.4)',
    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
    transition: 'all 0.15s',
  }}
    onMouseEnter={e => { e.currentTarget.style.background = danger ? 'rgba(248,81,73,0.12)' : 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = danger ? '#f85149' : '#fff'; }}
    onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = danger ? 'rgba(248,81,73,0.7)' : 'rgba(255,255,255,0.4)'; }}
  >{children}</button>
)

export default CodeHubChatbot
