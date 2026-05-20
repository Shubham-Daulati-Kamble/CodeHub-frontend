import React, { useState } from 'react'
import axios from 'axios'
import { useAuth } from '../../authContext'
import { Link, useNavigate } from 'react-router-dom'

const Logo = () => (
  <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
    <rect x="2" y="2" width="20" height="20" rx="4" stroke="var(--green)" strokeWidth="1.5"/>
    <path d="M8 9l-3 3 3 3M16 9l3 3-3 3M13 7l-2 10" stroke="var(--green)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
)

const CheckIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="3">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
)

const Signup = () => {
  const [form, setForm]       = useState({ username: '', email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')
  const { setCurrentUser }    = useAuth()
  const navigate              = useNavigate()

  const set = (key) => (e) => setForm(p => ({ ...p, [key]: e.target.value }))

  const pwChecks = [
    { label: '8+ characters', ok: form.password.length >= 8 },
    { label: 'Uppercase letter', ok: /[A-Z]/.test(form.password) },
    { label: 'Number', ok: /\d/.test(form.password) },
  ]

  const handleSignup = async (e) => {
    e.preventDefault()
    setError('')
    try {
      setLoading(true)
      const res = await axios.post('http://localhost:3002/signup', form)
      localStorage.setItem('token', res.data.token)
      localStorage.setItem('userId', res.data.userId)
      setCurrentUser(res.data.userId)
      navigate('/')
    } catch {
      setError('Signup failed. Username or email may already be taken.')
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg)', padding: '24px', position: 'relative', overflow: 'hidden',
    }}>
      {/* Background grid */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        backgroundImage: 'linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)',
        backgroundSize: '40px 40px',
        maskImage: 'radial-gradient(ellipse 60% 60% at 50% 50%, black, transparent)',
      }} />
      <div style={{
        position: 'absolute', top: '20%', left: '50%', transform: 'translateX(-50%)',
        width: '400px', height: '300px', borderRadius: '50%',
        background: 'radial-gradient(ellipse, rgba(57,211,83,0.05) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <div className="fade-up" style={{ position: 'relative', width: '100%', maxWidth: '400px' }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <Logo />
            <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '20px', color: 'var(--text)' }}>
              code<span style={{ color: 'var(--green)' }}>hub</span>
            </span>
          </div>
          <p style={{ color: 'var(--text-3)', fontSize: '12px', fontFamily: 'var(--font-mono)' }}>
            <span style={{ color: 'var(--green)' }}>~/</span> create your account
          </p>
        </div>

        {/* Card */}
        <div style={{
          background: 'var(--surface)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-xl)', padding: '28px',
          boxShadow: 'var(--shadow-md)',
        }}>
          {error && (
            <div className="fade-up" style={{
              background: 'rgba(248,81,73,0.08)', border: '1px solid rgba(248,81,73,0.2)',
              borderRadius: 'var(--radius)', padding: '10px 12px', marginBottom: '20px',
              color: 'var(--red)', fontSize: '12px', fontFamily: 'var(--font-mono)',
            }}>
              ✗ {error}
            </div>
          )}

          {[
            { label: 'Username', key: 'username', type: 'text', placeholder: 'johndoe' },
            { label: 'Email', key: 'email', type: 'email', placeholder: 'you@example.com' },
          ].map(f => (
            <div key={f.key} style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: 'var(--text-2)', fontFamily: 'var(--font-mono)', marginBottom: '6px' }}>{f.label}</label>
              <input
                type={f.type} value={form[f.key]} onChange={set(f.key)}
                placeholder={f.placeholder} autoComplete="off"
                style={inputStyle}
                onFocus={e => e.target.style.borderColor = 'rgba(57,211,83,0.4)'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'}
              />
            </div>
          ))}

          {/* Password */}
          <div style={{ marginBottom: '12px' }}>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: 'var(--text-2)', fontFamily: 'var(--font-mono)', marginBottom: '6px' }}>Password</label>
            <input
              type="password" value={form.password} onChange={set('password')}
              placeholder="••••••••"
              style={inputStyle}
              onFocus={e => e.target.style.borderColor = 'rgba(57,211,83,0.4)'}
              onBlur={e => e.target.style.borderColor = 'var(--border)'}
            />
          </div>

          {/* Password strength */}
          {form.password && (
            <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
              {pwChecks.map(c => (
                <div key={c.label} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  {c.ok
                    ? <CheckIcon />
                    : <span style={{ width: '12px', height: '12px', borderRadius: '50%', border: '1.5px solid var(--border)', display: 'inline-block' }} />
                  }
                  <span style={{ fontSize: '11px', color: c.ok ? 'var(--green)' : 'var(--text-3)', fontFamily: 'var(--font-mono)' }}>{c.label}</span>
                </div>
              ))}
            </div>
          )}

          <button
            onClick={handleSignup} disabled={loading}
            style={{
              width: '100%', padding: '10px',
              background: loading ? 'var(--surface-2)' : 'var(--green-dim)',
              color: loading ? 'var(--text-3)' : '#fff',
              border: `1px solid ${loading ? 'var(--border)' : 'rgba(57,211,83,0.3)'}`,
              borderRadius: 'var(--radius)', fontSize: '13px', fontWeight: 600,
              fontFamily: 'var(--font-mono)', cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s', letterSpacing: '0.04em',
            }}
            onMouseEnter={e => { if (!loading) { e.currentTarget.style.background = '#215c31'; e.currentTarget.style.boxShadow = '0 0 12px rgba(57,211,83,0.2)'; }}}
            onMouseLeave={e => { e.currentTarget.style.background = loading ? 'var(--surface-2)' : 'var(--green-dim)'; e.currentTarget.style.boxShadow = 'none'; }}
          >
            {loading ? (
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                <span style={{ width: '12px', height: '12px', border: '2px solid var(--text-3)', borderTopColor: 'var(--green)', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.8s linear infinite' }} />
                Creating account...
              </span>
            ) : '$ git init account'}
          </button>
        </div>

        <div style={{
          marginTop: '16px', textAlign: 'center', padding: '14px',
          border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)',
          background: 'var(--surface)',
        }}>
          <span style={{ color: 'var(--text-2)', fontSize: '12px', fontFamily: 'var(--font-mono)' }}>
            Already have an account?{' '}
            <Link to="/auth" style={{ color: 'var(--green)', fontWeight: 600, textDecoration: 'none' }}>Sign in →</Link>
          </span>
        </div>
      </div>
    </div>
  )
}

const inputStyle = {
  display: 'block', width: '100%', padding: '9px 12px',
  background: 'var(--bg-3)', border: '1px solid var(--border)',
  borderRadius: 'var(--radius)', color: 'var(--text)',
  fontSize: '13px', outline: 'none', transition: 'border-color 0.2s',
  fontFamily: 'var(--font-mono)',
}

export default Signup
