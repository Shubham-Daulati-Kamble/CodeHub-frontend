import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

const BASE = 'http://localhost:3002'

const TerminalLine = ({ text, delay = 0, color = '#c9d1d9' }) => {
  const [visible, setVisible] = useState(false)
  useEffect(() => { const t = setTimeout(() => setVisible(true), delay); return () => clearTimeout(t) }, [delay])
  return <div style={{ opacity: visible ? 1 : 0, transition: 'opacity 0.4s', color, fontFamily: 'monospace', fontSize: '13px', lineHeight: 2 }}>{text}</div>
}

const features = [
  { icon: '⚡', title: 'Lightning fast', desc: 'Powered by Groq AI — responses in milliseconds, not seconds' },
  { icon: '🔒', title: 'Secure by default', desc: 'JWT authentication, private repos, encrypted storage on AWS S3' },
  { icon: '🤖', title: 'AI everywhere', desc: 'Code review, commit messages, README generation, issue analysis' },
  { icon: '📜', title: 'Full git workflow', desc: 'init → add → commit → push → pull → revert — all in one CLI' },
  { icon: '💬', title: 'Team collaboration', desc: 'Follow devs, star repos, comment on issues, get notifications' },
  { icon: '📊', title: 'Rich analytics', desc: 'Contribution heatmap, commit history, repo insights dashboard' },
]

const stats = [
  { value: '6', label: 'Git commands' },
  { value: 'AI', label: 'Powered tools' },
  { value: 'S3', label: 'Cloud storage' },
  { value: '∞', label: 'Repositories' },
]

export default function Landing() {
  const [repoCount, setRepoCount] = useState('...')
  const [userCount, setUserCount] = useState('...')

  useEffect(() => {
    fetch(`${BASE}/repo/all`).then(r => r.json()).then(d => setRepoCount(Array.isArray(d) ? d.length : '?')).catch(() => setRepoCount('?'))
    fetch(`${BASE}/allUsers`).then(r => r.json()).then(d => setUserCount(Array.isArray(d) ? d.length : '?')).catch(() => setUserCount('?'))
  }, [])

  return (
    <div style={{ minHeight: '100vh', background: '#0a0b0e', color: '#c9d1d9', fontFamily: 'Inter, system-ui, sans-serif' }}>

      {/* Navbar */}
      <nav style={{ position: 'sticky', top: 0, zIndex: 100, background: 'rgba(10,11,14,0.95)', borderBottom: '1px solid rgba(255,255,255,0.07)', padding: '0 40px', height: '58px', display: 'flex', alignItems: 'center', gap: '16px', backdropFilter: 'blur(16px)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><rect x="2" y="2" width="20" height="20" rx="4" stroke="#39d353" strokeWidth="1.5"/><path d="M8 9l-3 3 3 3M16 9l3 3-3 3M13 7l-2 10" stroke="#39d353" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
          <span style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '15px' }}>code<span style={{ color: '#39d353' }}>hub</span></span>
        </div>
        <div style={{ flex: 1 }} />
        <Link to="/auth" style={{ padding: '6px 14px', color: 'rgba(255,255,255,0.6)', textDecoration: 'none', fontSize: '13px', transition: 'color .2s' }} onMouseEnter={e => e.currentTarget.style.color = '#fff'} onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.6)'}>Sign in</Link>
        <Link to="/signup" style={{ padding: '7px 16px', background: '#1a7f37', color: '#fff', border: '1px solid rgba(57,211,83,0.3)', borderRadius: '8px', textDecoration: 'none', fontSize: '13px', fontWeight: 600, fontFamily: 'monospace', transition: 'all .2s' }} onMouseEnter={e => e.currentTarget.style.background = '#215c31'} onMouseLeave={e => e.currentTarget.style.background = '#1a7f37'}>Get started →</Link>
      </nav>

      {/* Hero */}
      <section style={{ maxWidth: '900px', margin: '0 auto', padding: '80px 24px 60px', textAlign: 'center', position: 'relative' }}>
        {/* Grid bg */}
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(255,255,255,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.03) 1px,transparent 1px)', backgroundSize: '40px 40px', maskImage: 'radial-gradient(ellipse 80% 80% at 50% 0%,black,transparent)', pointerEvents: 'none' }} />
        {/* Glow */}
        <div style={{ position: 'absolute', top: '10%', left: '50%', transform: 'translateX(-50%)', width: '600px', height: '400px', background: 'radial-gradient(ellipse,rgba(57,211,83,0.08) 0%,transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />

        <div style={{ position: 'relative' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '5px 14px', background: 'rgba(57,211,83,0.08)', border: '1px solid rgba(57,211,83,0.2)', borderRadius: '20px', marginBottom: '24px', fontSize: '12px', fontFamily: 'monospace', color: '#39d353' }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#39d353', boxShadow: '0 0 6px #39d353', display: 'inline-block' }} /> AI-powered version control platform
          </div>

          <h1 style={{ fontSize: '56px', fontWeight: 700, lineHeight: 1.1, marginBottom: '20px', letterSpacing: '-2px', color: '#fff' }}>
            The developer platform<br /><span style={{ color: '#39d353' }}>built for 2026</span>
          </h1>

          <p style={{ fontSize: '18px', color: 'rgba(255,255,255,0.5)', marginBottom: '36px', lineHeight: 1.6, maxWidth: '560px', margin: '0 auto 36px' }}>
            CodeHub combines git-style version control with AI superpowers. Code review, commit messages, README generation — all powered by Groq AI.
          </p>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/signup" style={{ padding: '12px 28px', background: 'linear-gradient(135deg,#1a7f37,#39d353)', color: '#fff', borderRadius: '10px', textDecoration: 'none', fontSize: '15px', fontWeight: 700, fontFamily: 'monospace', boxShadow: '0 4px 20px rgba(57,211,83,0.3)', transition: 'all .2s' }} onMouseEnter={e => e.currentTarget.style.boxShadow = '0 8px 30px rgba(57,211,83,0.4)'} onMouseLeave={e => e.currentTarget.style.boxShadow = '0 4px 20px rgba(57,211,83,0.3)'}>Start for free →</Link>
            <Link to="/auth" style={{ padding: '12px 28px', background: 'transparent', color: 'rgba(255,255,255,0.7)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '10px', textDecoration: 'none', fontSize: '15px', fontFamily: 'monospace', transition: 'all .2s' }} onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.3)'; e.currentTarget.style.color = '#fff' }} onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)'; e.currentTarget.style.color = 'rgba(255,255,255,0.7)' }}>Sign in</Link>
          </div>
        </div>
      </section>

      {/* Live stats */}
      <section style={{ maxWidth: '700px', margin: '0 auto 60px', padding: '0 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '12px' }}>
          {[{ value: repoCount, label: 'Repos created' }, { value: userCount, label: 'Developers' }, ...stats.slice(2)].map((s, i) => (
            <div key={i} style={{ background: '#16181f', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '12px', padding: '20px', textAlign: 'center' }}>
              <div style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '28px', color: '#39d353', marginBottom: '4px' }}>{s.value}</div>
              <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', fontFamily: 'monospace' }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Terminal demo */}
      <section style={{ maxWidth: '700px', margin: '0 auto 80px', padding: '0 24px' }}>
        <div style={{ background: '#0d1117', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '14px', overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,0.5)' }}>
          <div style={{ background: '#161b22', padding: '10px 16px', display: 'flex', alignItems: 'center', gap: '6px', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
            {['#f85149','#e3b341','#39d353'].map((c,i) => <span key={i} style={{ width: '12px', height: '12px', borderRadius: '50%', background: c, display: 'inline-block' }} />)}
            <span style={{ fontFamily: 'monospace', fontSize: '12px', color: 'rgba(255,255,255,0.3)', marginLeft: '8px' }}>codehub — terminal</span>
          </div>
          <div style={{ padding: '20px 24px' }}>
            <TerminalLine text="$ codehub init my-project" delay={200} color="#39d353" />
            <TerminalLine text="  ✓ Repository initialised at .code/" delay={600} color="rgba(255,255,255,0.5)" />
            <TerminalLine text="$ codehub add src/index.js" delay={1200} color="#39d353" />
            <TerminalLine text="  ✓ File src/index.js added to staging area!" delay={1600} color="rgba(255,255,255,0.5)" />
            <TerminalLine text='$ codehub commit "feat: add user auth"' delay={2200} color="#39d353" />
            <TerminalLine text="  ✓ Commit a3f2b1c created successfully" delay={2600} color="rgba(255,255,255,0.5)" />
            <TerminalLine text="$ codehub push" delay={3200} color="#39d353" />
            <TerminalLine text="  ✓ All commits pushed to S3 ☁" delay={3600} color="rgba(255,255,255,0.5)" />
          </div>
        </div>
      </section>

      {/* Features */}
      <section style={{ maxWidth: '900px', margin: '0 auto 80px', padding: '0 24px' }}>
        <h2 style={{ textAlign: 'center', fontSize: '32px', fontWeight: 700, marginBottom: '12px', color: '#fff', letterSpacing: '-0.5px' }}>Everything you need</h2>
        <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.4)', fontSize: '15px', marginBottom: '40px' }}>A complete developer platform in one place</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '14px' }}>
          {features.map((f, i) => (
            <div key={i} style={{ background: '#16181f', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '12px', padding: '20px', transition: 'all .2s', cursor: 'default' }} onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(57,211,83,0.2)'; e.currentTarget.style.transform = 'translateY(-2px)' }} onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'; e.currentTarget.style.transform = 'none' }}>
              <div style={{ fontSize: '24px', marginBottom: '10px' }}>{f.icon}</div>
              <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#fff', marginBottom: '6px' }}>{f.title}</h3>
              <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', lineHeight: 1.6 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{ maxWidth: '600px', margin: '0 auto 80px', padding: '40px 24px', textAlign: 'center' }}>
        <div style={{ background: 'linear-gradient(135deg,rgba(57,211,83,0.06),rgba(88,166,255,0.06))', border: '1px solid rgba(57,211,83,0.15)', borderRadius: '20px', padding: '48px 32px' }}>
          <h2 style={{ fontSize: '28px', fontWeight: 700, color: '#fff', marginBottom: '12px', letterSpacing: '-0.5px' }}>Ready to code smarter?</h2>
          <p style={{ color: 'rgba(255,255,255,0.4)', marginBottom: '28px', fontSize: '14px' }}>Free forever. No credit card needed.</p>
          <Link to="/signup" style={{ padding: '12px 32px', background: 'linear-gradient(135deg,#1a7f37,#39d353)', color: '#fff', borderRadius: '10px', textDecoration: 'none', fontSize: '14px', fontWeight: 700, fontFamily: 'monospace', display: 'inline-block', boxShadow: '0 4px 20px rgba(57,211,83,0.3)' }}>Create free account →</Link>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid rgba(255,255,255,0.06)', padding: '24px', textAlign: 'center', fontSize: '12px', color: 'rgba(255,255,255,0.2)', fontFamily: 'monospace' }}>
        © 2026 CodeHub · Built with ❤️ and Groq AI
      </footer>
    </div>
  )
}
