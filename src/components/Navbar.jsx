import React, { useState, useEffect, useRef } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../authContext'

const BASE = 'http://localhost:3002'

const Logo = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
    <rect x="2" y="2" width="20" height="20" rx="4" stroke="#39d353" strokeWidth="1.5"/>
    <path d="M8 9l-3 3 3 3M16 9l3 3-3 3M13 7l-2 10" stroke="#39d353" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
)

export default function Navbar({ onNewRepo }) {
  const [search,     setSearch]     = useState('')
  const [userMenu,   setUserMenu]   = useState(false)
  const [notifOpen,  setNotifOpen]  = useState(false)
  const [notifs,     setNotifs]     = useState([])
  const [unread,     setUnread]     = useState(0)
  const [darkMode,   setDarkMode]   = useState(localStorage.getItem('theme') === 'light' ? false : true)
  const location  = useLocation()
  const navigate  = useNavigate()
  const { setCurrentUser } = useAuth()
  const userId    = localStorage.getItem('userId')
  const menuRef   = useRef(null)

  useEffect(() => {
    if (!userId) return
    fetch(`${BASE}/social/notifications/${userId}`)
      .then(r => r.json()).then(d => { setNotifs(d.notifications || []); setUnread(d.unread || 0) }).catch(() => {})
  }, [userId])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light')
    document.body.style.background = darkMode ? '#0a0b0e' : '#f6f8fa'
    document.body.style.color      = darkMode ? '#c9d1d9' : '#24292f'
    localStorage.setItem('theme', darkMode ? 'dark' : 'light')
  }, [darkMode])

  useEffect(() => {
    const handler = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) { setUserMenu(false); setNotifOpen(false) } }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const markRead = async () => {
    if (unread === 0) return
    try {
      await fetch(`${BASE}/social/notifications/${userId}/read`, { method: 'PATCH' })
      setUnread(0)
      setNotifs(p => p.map(n => ({ ...n, read: true })))
    } catch(e) {}
  }

  const logout = () => {
    localStorage.removeItem('token'); localStorage.removeItem('userId')
    setCurrentUser(null); navigate('/auth')
  }

  const isActive = (path) => location.pathname === path

  const navBg   = darkMode ? 'rgba(10,11,14,0.95)' : 'rgba(246,248,250,0.95)'
  const border  = darkMode ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.1)'
  const surface = darkMode ? '#16181f' : '#fff'
  const txt     = darkMode ? '#c9d1d9' : '#24292f'
  const txt2    = darkMode ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.5)'

  return (
    <nav style={{ position: 'sticky', top: 0, zIndex: 200, background: navBg, backdropFilter: 'blur(16px)', borderBottom: `1px solid ${border}`, height: '56px', display: 'flex', alignItems: 'center', padding: '0 20px', gap: '12px' }}>

      {/* Logo */}
      <Link to={userId ? '/dashboard' : '/'} style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none', flexShrink: 0 }}>
        <Logo />
        <span style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '14px', color: txt }}>code<span style={{ color: '#39d353' }}>hub</span></span>
      </Link>

      {/* Search */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: darkMode ? '#16181f' : '#fff', border: `1px solid ${border}`, borderRadius: '8px', padding: '5px 10px', width: '200px', transition: 'width .2s' }} onFocus={e => e.currentTarget.style.width = '260px'} onBlur={e => e.currentTarget.style.width = '200px'}>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={txt2} strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search..." style={{ background: 'none', border: 'none', outline: 'none', color: txt, fontSize: '12px', width: '100%', fontFamily: 'monospace' }} />
        <kbd style={{ fontSize: '10px', color: txt2, background: darkMode ? '#0a0b0e' : '#f6f8fa', border: `1px solid ${border}`, borderRadius: '3px', padding: '1px 4px' }}>/</kbd>
      </div>

      {userId && (
        <>
          <Link to="/dashboard" style={{ padding: '5px 10px', borderRadius: '6px', fontSize: '13px', fontWeight: isActive('/dashboard') ? 600 : 400, color: isActive('/dashboard') ? txt : txt2, background: isActive('/dashboard') ? (darkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)') : 'transparent', textDecoration: 'none', transition: 'all .15s', border: isActive('/dashboard') ? `1px solid ${border}` : '1px solid transparent' }}>Dashboard</Link>
          <Link to="/profile"   style={{ padding: '5px 10px', borderRadius: '6px', fontSize: '13px', fontWeight: isActive('/profile')   ? 600 : 400, color: isActive('/profile')   ? txt : txt2, background: isActive('/profile')   ? (darkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)') : 'transparent', textDecoration: 'none', transition: 'all .15s', border: isActive('/profile')   ? `1px solid ${border}` : '1px solid transparent' }}>Profile</Link>
        </>
      )}

      <div style={{ flex: 1 }} />

      {/* Dark mode toggle */}
      <button onClick={() => setDarkMode(p => !p)} title="Toggle theme" style={{ width: '32px', height: '32px', borderRadius: '8px', border: `1px solid ${border}`, background: 'transparent', color: txt2, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '15px', transition: 'all .15s' }} onMouseEnter={e => { e.currentTarget.style.color = txt; e.currentTarget.style.background = darkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)' }} onMouseLeave={e => { e.currentTarget.style.color = txt2; e.currentTarget.style.background = 'transparent' }}>
        {darkMode ? '☀️' : '🌙'}
      </button>

      {userId && (
        <>
          {/* New repo */}
          <button onClick={onNewRepo} style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '5px 10px', background: 'rgba(57,211,83,0.08)', border: '1px solid rgba(57,211,83,0.25)', borderRadius: '8px', color: '#39d353', fontSize: '12px', fontWeight: 600, cursor: 'pointer', fontFamily: 'monospace', transition: 'all .2s' }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(57,211,83,0.15)'} onMouseLeave={e => e.currentTarget.style.background = 'rgba(57,211,83,0.08)'}>
            + New
          </button>

          {/* Notifications */}
          <div ref={menuRef} style={{ position: 'relative' }}>
            <button onClick={() => { setNotifOpen(p => !p); if (!notifOpen) markRead() }} style={{ position: 'relative', width: '32px', height: '32px', borderRadius: '8px', border: `1px solid ${border}`, background: 'transparent', color: txt2, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', transition: 'all .15s' }}>
              🔔
              {unread > 0 && <span style={{ position: 'absolute', top: '-4px', right: '-4px', width: '16px', height: '16px', borderRadius: '50%', background: '#f85149', color: '#fff', fontSize: '9px', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'monospace' }}>{unread > 9 ? '9+' : unread}</span>}
            </button>

            {notifOpen && (
              <div style={{ position: 'absolute', top: 'calc(100% + 8px)', right: 0, width: '300px', background: surface, border: `1px solid ${border}`, borderRadius: '12px', boxShadow: '0 20px 40px rgba(0,0,0,0.4)', zIndex: 300, overflow: 'hidden' }}>
                <div style={{ padding: '12px 14px', borderBottom: `1px solid ${border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '13px', fontWeight: 600, color: txt, fontFamily: 'monospace' }}>Notifications</span>
                  {unread > 0 && <span style={{ fontSize: '11px', color: '#39d353', fontFamily: 'monospace' }}>{unread} new</span>}
                </div>
                <div style={{ maxHeight: '320px', overflowY: 'auto' }}>
                  {notifs.length === 0 ? (
                    <div style={{ padding: '32px', textAlign: 'center', color: txt2, fontSize: '13px' }}>🎉 All caught up!</div>
                  ) : notifs.map(n => (
                    <div key={n._id} style={{ padding: '10px 14px', borderBottom: `1px solid ${border}`, background: !n.read ? (darkMode ? 'rgba(57,211,83,0.04)' : 'rgba(57,211,83,0.04)') : 'transparent', transition: 'background .15s' }} onMouseEnter={e => e.currentTarget.style.background = darkMode ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)'} onMouseLeave={e => e.currentTarget.style.background = !n.read ? 'rgba(57,211,83,0.04)' : 'transparent'}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                        <span style={{ fontSize: '16px', flexShrink: 0 }}>{n.type === 'star' ? '⭐' : n.type === 'follow' ? '👤' : n.type === 'comment' ? '💬' : '🐛'}</span>
                        <div>
                          <p style={{ fontSize: '12px', color: txt, lineHeight: 1.5, marginBottom: '2px' }}>{n.message}</p>
                          <p style={{ fontSize: '10px', color: txt2, fontFamily: 'monospace' }}>{new Date(n.createdAt).toLocaleDateString()}</p>
                        </div>
                        {!n.read && <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#39d353', flexShrink: 0, marginTop: '4px', marginLeft: 'auto' }} />}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Avatar */}
          <div style={{ position: 'relative' }}>
            <button onClick={() => setUserMenu(p => !p)} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'transparent', border: `1px solid ${border}`, borderRadius: '8px', padding: '4px 8px 4px 4px', cursor: 'pointer', transition: 'border-color .2s' }} onMouseEnter={e => e.currentTarget.style.borderColor = darkMode ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.2)'} onMouseLeave={e => e.currentTarget.style.borderColor = border}>
              <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'linear-gradient(135deg,#1a7f37,#58a6ff)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: 700, color: '#fff', fontFamily: 'monospace' }}>{userId?.slice(-2).toUpperCase()}</div>
              <span style={{ fontSize: '12px', color: txt2 }}>▾</span>
            </button>
            {userMenu && (
              <div style={{ position: 'absolute', top: 'calc(100% + 8px)', right: 0, width: '180px', background: surface, border: `1px solid ${border}`, borderRadius: '12px', boxShadow: '0 20px 40px rgba(0,0,0,0.4)', overflow: 'hidden', zIndex: 300 }}>
                {[{ label: '👤 Your profile', action: () => { navigate('/profile'); setUserMenu(false) } }, { label: '📊 Dashboard', action: () => { navigate('/dashboard'); setUserMenu(false) } }, { label: '—', action: null }, { label: '🚪 Sign out', action: logout, danger: true }].map((item, i) => (
                  item.label === '—'
                    ? <div key={i} style={{ height: '1px', background: border, margin: '4px 0' }} />
                    : <button key={i} onClick={item.action} style={{ display: 'block', width: '100%', textAlign: 'left', padding: '9px 14px', background: 'none', border: 'none', color: item.danger ? '#f85149' : txt, fontSize: '13px', cursor: 'pointer', transition: 'background .15s' }} onMouseEnter={e => e.currentTarget.style.background = darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'} onMouseLeave={e => e.currentTarget.style.background = 'none'}>{item.label}</button>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {!userId && (
        <div style={{ display: 'flex', gap: '8px' }}>
          <Link to="/auth"   style={{ padding: '6px 14px', color: txt2, textDecoration: 'none', fontSize: '13px' }}>Sign in</Link>
          <Link to="/signup" style={{ padding: '6px 14px', background: '#1a7f37', color: '#fff', border: '1px solid rgba(57,211,83,0.3)', borderRadius: '8px', textDecoration: 'none', fontSize: '13px', fontWeight: 600, fontFamily: 'monospace' }}>Sign up</Link>
        </div>
      )}
    </nav>
  )
}




