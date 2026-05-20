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

const EyeIcon = ({ open }) => open ? (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
  </svg>
) : (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
    <line x1="1" y1="1" x2="23" y2="23"/>
  </svg>
)

const Login = () => {
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw]     = useState(false)
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')
  const { setCurrentUser }      = useAuth()
  const navigate                = useNavigate()

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    try {
      setLoading(true)
      const res = await axios.post('http://localhost:3002/login', { email, password })
      localStorage.setItem('token', res.data.token)
      localStorage.setItem('userId', res.data.userId)
      setCurrentUser(res.data.userId)
      navigate('/')
    } catch {
      setError('Invalid credentials. Check your email and password.')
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

      {/* Glow blob */}
      <div style={{
        position: 'absolute', top: '20%', left: '50%', transform: 'translateX(-50%)',
        width: '400px', height: '300px', borderRadius: '50%',
        background: 'radial-gradient(ellipse, rgba(57,211,83,0.06) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <div className="fade-up" style={{ position: 'relative', width: '100%', maxWidth: '380px' }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <Logo />
            <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '20px', color: 'var(--text)' }}>
              code<span style={{ color: 'var(--green)' }}>hub</span>
            </span>
          </div>
          <p style={{ color: 'var(--text-3)', fontSize: '12px', fontFamily: 'var(--font-mono)' }}>
            <span style={{ color: 'var(--green)' }}>~/</span> sign in to continue
          </p>
        </div>

        {/* Card */}
        <div style={{
          background: 'var(--surface)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-xl)', padding: '28px',
          boxShadow: '0 0 0 1px rgba(57,211,83,0.04), var(--shadow-md)',
        }}>
          {error && (
            <div className="fade-up" style={{
              background: 'rgba(248,81,73,0.08)', border: '1px solid rgba(248,81,73,0.2)',
              borderRadius: 'var(--radius)', padding: '10px 12px', marginBottom: '20px',
              color: 'var(--red)', fontSize: '12px', fontFamily: 'var(--font-mono)',
              display: 'flex', alignItems: 'center', gap: '8px',
            }}>
              <span>✗</span> {error}
            </div>
          )}

          {[
            { label: 'Email', value: email, setter: setEmail, type: 'email', placeholder: 'you@example.com' },
          ].map(f => (
            <Field key={f.label} {...f} />
          ))}

          {/* Password with toggle */}
          <div style={{ marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <Label>Password</Label>
              <span style={{ fontSize: '11px', color: 'var(--blue)', cursor: 'pointer', fontFamily: 'var(--font-mono)' }}>
                Forgot password?
              </span>
            </div>
            <div style={{ position: 'relative' }}>
              <input
                type={showPw ? 'text' : 'password'}
                value={password} onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                style={{ ...inputStyle, paddingRight: '38px' }}
                onFocus={e => e.target.style.borderColor = 'rgba(57,211,83,0.4)'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'}
              />
              <button onClick={() => setShowPw(p => !p)} style={{
                position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)',
                background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)',
                display: 'flex', alignItems: 'center', padding: 0,
              }}
                onMouseEnter={e => e.currentTarget.style.color = 'var(--text-2)'}
                onMouseLeave={e => e.currentTarget.style.color = 'var(--text-3)'}
              ><EyeIcon open={showPw} /></button>
            </div>
          </div>

          <button
            onClick={handleLogin} disabled={loading}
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
                Authenticating...
              </span>
            ) : '$ git login'}
          </button>
        </div>

        {/* Signup link */}
        <div style={{
          marginTop: '16px', textAlign: 'center', padding: '14px',
          border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)',
          background: 'var(--surface)',
        }}>
          <span style={{ color: 'var(--text-2)', fontSize: '12px', fontFamily: 'var(--font-mono)' }}>
            New here?{' '}
            <Link to="/signup" style={{ color: 'var(--green)', fontWeight: 600, textDecoration: 'none' }}>
              Create account →
            </Link>
          </span>
        </div>
      </div>
    </div>
  )
}

const Label = ({ children }) => (
  <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: 'var(--text-2)', fontFamily: 'var(--font-mono)' }}>
    {children}
  </label>
)

const Field = ({ label, value, setter, type, placeholder }) => (
  <div style={{ marginBottom: '16px' }}>
    <Label>{label}</Label>
    <input
      type={type} value={value} onChange={e => setter(e.target.value)}
      placeholder={placeholder} autoComplete="off"
      style={{ ...inputStyle, marginTop: '6px' }}
      onFocus={e => e.target.style.borderColor = 'rgba(57,211,83,0.4)'}
      onBlur={e => e.target.style.borderColor = 'var(--border)'}
    />
  </div>
)

const inputStyle = {
  display: 'block', width: '100%', padding: '9px 12px',
  background: 'var(--bg-3)', border: '1px solid var(--border)',
  borderRadius: 'var(--radius)', color: 'var(--text)',
  fontSize: '13px', outline: 'none', transition: 'border-color 0.2s',
  fontFamily: 'var(--font-mono)',
}

export default Login
