import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../Navbar'
import AIToolkit from '../AIToolkit'

const BASE = 'http://localhost:3002'

const RepoIcon  = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 3h18v18H3z" strokeLinejoin="round"/><path d="M3 9h18M9 21V9"/></svg>
const LockIcon  = () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
const GlobeIcon = () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
const StarIcon  = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
const TrashIcon = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>
const EyeIcon   = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
const PlusIcon  = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 5v14M5 12h14"/></svg>
const ForkIcon  = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="6" cy="18" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="6" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/></svg>

const langColors = { JavaScript:'#f1e05a', TypeScript:'#3178c6', Python:'#3572A5', HTML:'#e34c26', CSS:'#563d7c', Go:'#00ADD8', Rust:'#dea584' }
const getLang   = (name='') => Object.keys(langColors)[name.length % Object.keys(langColors).length]
const timeAgo   = (name='') => ['2 days ago','5 days ago','last week','3 weeks ago'][name.length % 4]
const starCount = (name='') => ((name.charCodeAt(0)||10) % 40) + 1

const Pill = ({ children, color='rgba(255,255,255,0.4)', bg='rgba(255,255,255,0.05)', border='rgba(255,255,255,0.1)' }) => (
  <span style={{ fontSize:'11px', padding:'2px 8px', borderRadius:'20px', border:`1px solid ${border}`, color, background:bg, display:'inline-flex', alignItems:'center', gap:'4px', flexShrink:0, fontFamily:'monospace' }}>{children}</span>
)

const IconBtn = ({ children, onClick, title, danger }) => (
  <button title={title} onClick={onClick}
    style={{ display:'flex', alignItems:'center', justifyContent:'center', width:'28px', height:'28px', background:'transparent', border:'1px solid rgba(255,255,255,0.08)', borderRadius:'6px', cursor:'pointer', color:'rgba(255,255,255,0.3)', transition:'all .15s' }}
    onMouseEnter={e=>{ e.currentTarget.style.color=danger?'#f85149':'#c9d1d9'; e.currentTarget.style.borderColor=danger?'rgba(248,81,73,0.4)':'rgba(255,255,255,0.2)'; if(danger) e.currentTarget.style.background='rgba(248,81,73,0.06)' }}
    onMouseLeave={e=>{ e.currentTarget.style.color='rgba(255,255,255,0.3)'; e.currentTarget.style.borderColor='rgba(255,255,255,0.08)'; e.currentTarget.style.background='transparent' }}
  >{children}</button>
)

// ── New Repo Modal
const NewRepoModal = ({ onClose, onCreate }) => {
  const [name, setName]             = useState('')
  const [description, setDesc]      = useState('')
  const [visibility, setVisibility] = useState(true)
  const [creating, setCreating]     = useState(false)
  const [error, setError]           = useState('')

  const handleCreate = async () => {
    if (!name.trim()) return
    const userId = localStorage.getItem('userId')
    try {
      setCreating(true)
      setError('')
      const res  = await fetch(`${BASE}/repo/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description, visibility, owner: userId })
      })
      const data = await res.json()
      if (res.ok) {
        onCreate({ _id: data.repositoryID, name, description, visibility })
        onClose()
      } else {
        setError(data.error || 'Failed to create repo')
      }
    } catch(e) {
      setError('Network error — is backend running?')
    } finally {
      setCreating(false)
    }
  }

  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.8)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000, backdropFilter:'blur(6px)' }}
      onClick={e=>{ if(e.target===e.currentTarget) onClose() }}>
      <div style={{ background:'#0f1014', border:'1px solid rgba(255,255,255,0.1)', borderRadius:'16px', padding:'28px', width:'460px', boxShadow:'0 20px 60px rgba(0,0,0,0.7)' }}>
        <h2 style={{ fontFamily:'monospace', fontSize:'16px', fontWeight:600, color:'#fff', marginBottom:'20px' }}>
          <span style={{color:'#39d353'}}>$ </span>git init new-repo
        </h2>

        {error && (
          <div style={{ background:'rgba(248,81,73,0.1)', border:'1px solid rgba(248,81,73,0.3)', borderRadius:'8px', padding:'8px 12px', marginBottom:'14px', color:'#f85149', fontSize:'12px', fontFamily:'monospace' }}>
            ⚠ {error}
          </div>
        )}

        {[{label:'Repository name *', val:name, set:setName, ph:'my-awesome-project'}, {label:'Description', val:description, set:setDesc, ph:'What does this repo do?'}].map(f=>(
          <div key={f.label} style={{marginBottom:'14px'}}>
            <label style={{display:'block',fontSize:'12px',color:'rgba(255,255,255,0.5)',fontFamily:'monospace',marginBottom:'6px'}}>{f.label}</label>
            <input type="text" value={f.val} placeholder={f.ph} onChange={e=>f.set(e.target.value)}
              style={{display:'block',width:'100%',padding:'9px 12px',background:'#16181f',border:'1px solid rgba(255,255,255,0.09)',borderRadius:'8px',color:'#c9d1d9',fontSize:'13px',outline:'none',fontFamily:'monospace',boxSizing:'border-box',transition:'border-color .2s'}}
              onFocus={e=>e.target.style.borderColor='rgba(57,211,83,0.4)'}
              onBlur={e=>e.target.style.borderColor='rgba(255,255,255,0.09)'}
            />
          </div>
        ))}

        <div style={{marginBottom:'22px'}}>
          <label style={{fontSize:'12px',color:'rgba(255,255,255,0.5)',fontFamily:'monospace',display:'block',marginBottom:'8px'}}>Visibility</label>
          <div style={{display:'flex',gap:'10px'}}>
            {[{l:'🌍 Public',v:true},{l:'🔒 Private',v:false}].map(opt=>(
              <button key={opt.l} onClick={()=>setVisibility(opt.v)}
                style={{flex:1,padding:'9px',border:`1px solid ${visibility===opt.v?'rgba(57,211,83,0.4)':'rgba(255,255,255,0.09)'}`,borderRadius:'8px',cursor:'pointer',background:visibility===opt.v?'rgba(57,211,83,0.08)':'transparent',color:visibility===opt.v?'#39d353':'rgba(255,255,255,0.5)',fontSize:'13px',fontFamily:'monospace',transition:'all .15s'}}
              >{opt.l}</button>
            ))}
          </div>
        </div>

        <div style={{display:'flex',gap:'10px',justifyContent:'flex-end'}}>
          <button onClick={onClose} style={{padding:'8px 16px',background:'transparent',border:'1px solid rgba(255,255,255,0.09)',borderRadius:'8px',color:'rgba(255,255,255,0.5)',fontSize:'13px',cursor:'pointer',fontFamily:'monospace'}}>Cancel</button>
          <button onClick={handleCreate} disabled={creating||!name.trim()}
            style={{padding:'8px 20px',background:'#1a7f37',color:'#fff',border:'1px solid rgba(57,211,83,0.3)',borderRadius:'8px',fontSize:'13px',fontWeight:600,cursor:creating?'not-allowed':'pointer',opacity:creating||!name.trim()?0.5:1,fontFamily:'monospace',transition:'all .2s'}}
            onMouseEnter={e=>{ if(!creating&&name.trim()) e.currentTarget.style.background='#215c31' }}
            onMouseLeave={e=>e.currentTarget.style.background='#1a7f37'}
          >{creating?'Creating...':'$ git init'}</button>
        </div>
      </div>
    </div>
  )
}

// ── Main Dashboard
const Dashboard = () => {
  const navigate = useNavigate()   // ← THIS is how repo cards navigate to detail page

  const [repositories,  setRepositories]  = useState([])
  const [allRepos,      setAllRepos]      = useState([])
  const [searchQuery,   setSearchQuery]   = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [loading,       setLoading]       = useState(true)
  const [searching,     setSearching]     = useState(false)
  const [showModal,     setShowModal]     = useState(false)
  const [filter,        setFilter]        = useState('all')
  const [sortBy,        setSortBy]        = useState('updated')
  const [deletingId,    setDeletingId]    = useState(null)
  const [useAiSearch,   setUseAiSearch]   = useState(false)
  const [starredMap,    setStarredMap]    = useState({})  // track real star state per repo

  const userId = localStorage.getItem('userId')

  // Fetch repos on load
  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [uRes, aRes] = await Promise.all([
          fetch(`${BASE}/repo/user/${userId}`).then(r=>r.json()),
          fetch(`${BASE}/repo/all`).then(r=>r.json()),
        ])
        const myRepos = uRes.repositories || []
        setRepositories(myRepos)
        setAllRepos(aRes || [])
        setSearchResults(myRepos)
      } catch(e) {
        console.error('Error fetching repos:', e)
      } finally {
        setLoading(false)
      }
    }
    if (userId) fetchAll()
  }, [userId])

  // Search filter
  useEffect(() => {
    if (!searchQuery) { setSearchResults(repositories); return }
    if (!useAiSearch) {
      setSearchResults(repositories.filter(r => r.name.toLowerCase().includes(searchQuery.toLowerCase())))
      return
    }
    const timer = setTimeout(async () => {
      try {
        setSearching(true)
        const res  = await fetch(`${BASE}/ai/search-repos`, {
          method: 'POST', headers: {'Content-Type':'application/json'},
          body: JSON.stringify({ query: searchQuery, repos: repositories })
        })
        const data = await res.json()
        setSearchResults(data.results || [])
      } catch { setSearchResults([]) }
      finally { setSearching(false) }
    }, 600)
    return () => clearTimeout(timer)
  }, [searchQuery, repositories, useAiSearch])

  const filtered = searchResults
    .filter(r => filter==='all' || (filter==='public' ? r.visibility : !r.visibility))
    .sort((a,b) => sortBy==='name' ? a.name.localeCompare(b.name) : sortBy==='stars' ? starCount(b.name)-starCount(a.name) : 0)

  const handleDelete = async (id, e) => {
    e.stopPropagation()  // prevent navigating to repo detail when clicking delete
    if (!window.confirm('Delete this repository? This cannot be undone.')) return
    try {
      setDeletingId(id)
      await fetch(`${BASE}/repo/delete/${id}`, { method:'DELETE' })
      setRepositories(p => p.filter(r => r._id !== id))
    } catch(e) { console.error(e) }
    finally { setDeletingId(null) }
  }

  const handleToggle = async (id, e) => {
    e.stopPropagation()  // prevent navigating to repo detail
    try {
      await fetch(`${BASE}/repo/toggle/${id}`, { method:'PATCH' })
      setRepositories(p => p.map(r => r._id===id ? {...r, visibility: !r.visibility} : r))
    } catch(e) { console.error(e) }
  }

  // Real star handler using the social API
  const handleStar = async (id, e) => {
    e.stopPropagation()  // prevent navigating to repo detail
    if (!userId) return
    try {
      const res  = await fetch(`${BASE}/social/star`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, repoId: id })
      })
      const data = await res.json()
      setStarredMap(p => ({ ...p, [id]: data.starred }))
    } catch(e) { console.error(e) }
  }

  // Open repo detail page — this is what makes repo cards clickable!
  const openRepo = (id) => {
    navigate(`/repo/${id}`)
  }

  const publicCount  = repositories.filter(r=>r.visibility).length
  const privateCount = repositories.filter(r=>!r.visibility).length

  return (
    <>
      <Navbar onNewRepo={()=>setShowModal(true)} />
      <div style={{maxWidth:'1280px',margin:'0 auto',padding:'28px 20px',display:'grid',gridTemplateColumns:'260px 1fr 220px',gap:'24px'}}>

        {/* ── Left sidebar: Explore all repos ── */}
        <aside>
          <p style={{fontSize:'11px',fontWeight:600,color:'rgba(255,255,255,0.3)',textTransform:'uppercase',letterSpacing:'0.1em',marginBottom:'12px',fontFamily:'monospace'}}>
            Explore repos
          </p>
          <div style={{display:'flex',flexDirection:'column',gap:'8px'}}>
            {loading
              ? Array.from({length:5}).map((_,i) => (
                  <div key={i} style={{height:'72px',borderRadius:'10px',background:'linear-gradient(90deg,#16181f 25%,#1c1e27 50%,#16181f 75%)',backgroundSize:'200% 100%',animation:'shimmer 1.8s infinite'}}/>
                ))
              : allRepos.slice(0,7).map(repo => {
                  const lang = getLang(repo.name)
                  return (
                    // ← Click sidebar repo to open detail page
                    <div key={repo._id}
                      onClick={() => openRepo(repo._id)}
                      style={{background:'#16181f',border:'1px solid rgba(255,255,255,0.07)',borderRadius:'10px',padding:'12px 14px',cursor:'pointer',transition:'all .15s'}}
                      onMouseEnter={e=>{e.currentTarget.style.borderColor='rgba(57,211,83,0.2)';e.currentTarget.style.transform='translateX(2px)'}}
                      onMouseLeave={e=>{e.currentTarget.style.borderColor='rgba(255,255,255,0.07)';e.currentTarget.style.transform='none'}}
                    >
                      <div style={{display:'flex',alignItems:'center',gap:'6px',marginBottom:'4px'}}>
                        <span style={{color:'#58a6ff'}}><RepoIcon/></span>
                        <span style={{fontWeight:600,fontSize:'12px',color:'#58a6ff',fontFamily:'monospace',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{repo.name}</span>
                      </div>
                      {repo.description && <p style={{fontSize:'11px',color:'rgba(255,255,255,0.35)',lineHeight:1.4,marginBottom:'8px'}}>{repo.description}</p>}
                      <div style={{display:'flex',alignItems:'center',gap:'8px'}}>
                        <span style={{width:'8px',height:'8px',borderRadius:'50%',background:langColors[lang],display:'inline-block',flexShrink:0}}/>
                        <span style={{fontSize:'11px',color:'rgba(255,255,255,0.3)',fontFamily:'monospace'}}>{lang}</span>
                        <span style={{fontSize:'11px',color:'rgba(255,255,255,0.3)',marginLeft:'auto',display:'flex',alignItems:'center',gap:'3px'}}><StarIcon/> {starCount(repo.name)}</span>
                      </div>
                    </div>
                  )
                })
            }
          </div>
        </aside>

        {/* ── Main: Your repos ── */}
        <main>
          {/* Search + filter bar */}
          <div style={{display:'flex',gap:'8px',marginBottom:'12px',alignItems:'center',flexWrap:'wrap'}}>
            <div style={{flex:1,minWidth:'180px',display:'flex',alignItems:'center',gap:'8px',background:'#16181f',border:'1px solid rgba(255,255,255,0.09)',borderRadius:'8px',padding:'7px 12px'}}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
              <input value={searchQuery} onChange={e=>setSearchQuery(e.target.value)}
                placeholder={useAiSearch ? "AI search: 'show my Python projects'..." : "Find a repository..."}
                style={{background:'none',border:'none',outline:'none',color:'#c9d1d9',fontSize:'13px',width:'100%',fontFamily:'monospace'}}
              />
              {searching && <span style={{fontSize:'10px',color:'#39d353',fontFamily:'monospace',flexShrink:0}}>AI searching...</span>}
            </div>

            <button onClick={()=>setUseAiSearch(p=>!p)} title="Toggle AI search"
              style={{padding:'7px 10px',borderRadius:'8px',border:`1px solid ${useAiSearch?'rgba(57,211,83,0.4)':'rgba(255,255,255,0.09)'}`,background:useAiSearch?'rgba(57,211,83,0.08)':'transparent',color:useAiSearch?'#39d353':'rgba(255,255,255,0.4)',fontSize:'12px',cursor:'pointer',fontFamily:'monospace',transition:'all .15s'}}
            >✨ AI</button>

            {['all','public','private'].map(f=>(
              <button key={f} onClick={()=>setFilter(f)}
                style={{padding:'6px 12px',fontSize:'12px',cursor:'pointer',border:`1px solid ${filter===f?'rgba(57,211,83,0.4)':'rgba(255,255,255,0.09)'}`,borderRadius:'8px',fontFamily:'monospace',background:filter===f?'rgba(57,211,83,0.08)':'#16181f',color:filter===f?'#39d353':'rgba(255,255,255,0.4)',transition:'all .15s',textTransform:'capitalize'}}
              >{f}</button>
            ))}

            <select value={sortBy} onChange={e=>setSortBy(e.target.value)}
              style={{padding:'6px 10px',background:'#16181f',border:'1px solid rgba(255,255,255,0.09)',borderRadius:'8px',color:'rgba(255,255,255,0.5)',fontSize:'12px',outline:'none',cursor:'pointer',fontFamily:'monospace'}}>
              <option value="updated">Last updated</option>
              <option value="name">Name A-Z</option>
              <option value="stars">Most stars</option>
            </select>

            <AIToolkit />

            <button onClick={()=>setShowModal(true)}
              style={{display:'flex',alignItems:'center',gap:'6px',padding:'7px 14px',background:'#1a7f37',color:'#fff',border:'1px solid rgba(57,211,83,0.3)',borderRadius:'8px',fontSize:'13px',fontWeight:600,cursor:'pointer',fontFamily:'monospace',transition:'all .2s'}}
              onMouseEnter={e=>e.currentTarget.style.background='#215c31'}
              onMouseLeave={e=>e.currentTarget.style.background='#1a7f37'}
            ><PlusIcon/> New</button>
          </div>

          {/* Count */}
          <div style={{marginBottom:'12px',display:'flex',alignItems:'center',gap:'8px'}}>
            <span style={{fontSize:'12px',color:'rgba(255,255,255,0.3)',fontFamily:'monospace'}}>
              {filtered.length} repositor{filtered.length===1?'y':'ies'}
            </span>
            <Pill color="#58a6ff">{publicCount} public</Pill>
            <Pill>{privateCount} private</Pill>
          </div>

          {/* Repo list */}
          {loading
            ? Array.from({length:3}).map((_,i) => (
                <div key={i} style={{height:'88px',borderRadius:'10px',background:'linear-gradient(90deg,#16181f 25%,#1c1e27 50%,#16181f 75%)',backgroundSize:'200% 100%',animation:'shimmer 1.8s infinite',marginBottom:'8px'}}/>
              ))
            : filtered.length===0
              ? (
                <div style={{textAlign:'center',padding:'60px 20px',border:'1px dashed rgba(255,255,255,0.1)',borderRadius:'16px',background:'#16181f'}}>
                  <div style={{fontSize:'32px',marginBottom:'12px'}}>📂</div>
                  <p style={{color:'rgba(255,255,255,0.3)',fontSize:'13px',fontFamily:'monospace',marginBottom:'16px'}}>
                    {searchQuery ? `No results for "${searchQuery}"` : 'No repositories yet — create your first one!'}
                  </p>
                  <button onClick={()=>setShowModal(true)}
                    style={{padding:'8px 20px',background:'#1a7f37',color:'#fff',border:'1px solid rgba(57,211,83,0.3)',borderRadius:'8px',fontSize:'12px',cursor:'pointer',fontFamily:'monospace'}}>
                    $ git init first-repo
                  </button>
                </div>
              )
              : (
                <div style={{display:'flex',flexDirection:'column',gap:'8px'}}>
                  {filtered.map(repo => {
                    const lang    = getLang(repo.name)
                    const stars   = starCount(repo.name)
                    const isStarred = starredMap[repo._id]
                    return (
                      // ← THE FIX: entire card is clickable, navigates to /repo/:id
                      <div key={repo._id}
                        onClick={() => openRepo(repo._id)}
                        style={{padding:'18px 20px',background:'#16181f',border:'1px solid rgba(255,255,255,0.07)',borderRadius:'10px',transition:'all .15s',display:'flex',justifyContent:'space-between',alignItems:'flex-start',opacity:deletingId===repo._id?0.4:1,cursor:'pointer'}}
                        onMouseEnter={e=>e.currentTarget.style.borderColor='rgba(57,211,83,0.2)'}
                        onMouseLeave={e=>e.currentTarget.style.borderColor='rgba(255,255,255,0.07)'}
                      >
                        <div style={{flex:1,minWidth:0}}>
                          {/* Repo name — clicking this navigates too (parent card handles it) */}
                          <div style={{display:'flex',alignItems:'center',gap:'8px',marginBottom:'6px',flexWrap:'wrap'}}>
                            <span style={{fontFamily:'monospace',fontWeight:700,fontSize:'14px',color:'#58a6ff',textDecoration:'underline',textDecorationColor:'transparent',transition:'text-decoration-color .15s'}}
                              onMouseEnter={e=>e.currentTarget.style.textDecorationColor='#58a6ff'}
                              onMouseLeave={e=>e.currentTarget.style.textDecorationColor='transparent'}
                            >{repo.name}</span>
                            <Pill
                              color={repo.visibility?'#58a6ff':'rgba(255,255,255,0.3)'}
                              border={repo.visibility?'rgba(88,166,255,0.3)':'rgba(255,255,255,0.1)'}
                              bg={repo.visibility?'rgba(88,166,255,0.05)':'rgba(255,255,255,0.03)'}
                            >
                              {repo.visibility ? <><GlobeIcon/> Public</> : <><LockIcon/> Private</>}
                            </Pill>
                          </div>

                          {repo.description && (
                            <p style={{fontSize:'12px',color:'rgba(255,255,255,0.4)',marginBottom:'10px',lineHeight:1.5}}>{repo.description}</p>
                          )}

                          <div style={{display:'flex',alignItems:'center',gap:'14px',fontSize:'11px',color:'rgba(255,255,255,0.3)',fontFamily:'monospace',flexWrap:'wrap'}}>
                            <span style={{display:'flex',alignItems:'center',gap:'5px'}}>
                              <span style={{width:'8px',height:'8px',borderRadius:'50%',background:langColors[lang],display:'inline-block'}}/>{lang}
                            </span>
                            <span style={{display:'flex',alignItems:'center',gap:'4px'}}><StarIcon/> {stars}</span>
                            <span style={{display:'flex',alignItems:'center',gap:'4px'}}><ForkIcon/> {Math.floor(stars/3)}</span>
                            <span>Updated {timeAgo(repo.name)}</span>
                          </div>
                        </div>

                        {/* Action buttons — stopPropagation so clicking them does NOT open repo */}
                        <div style={{display:'flex',gap:'6px',alignItems:'center',flexShrink:0,marginLeft:'12px'}}>
                          <IconBtn title={repo.visibility?'Make private':'Make public'} onClick={e=>handleToggle(repo._id,e)}>
                            <EyeIcon/>
                          </IconBtn>
                          <IconBtn title="Delete repo" danger onClick={e=>handleDelete(repo._id,e)}>
                            <TrashIcon/>
                          </IconBtn>
                          {/* Real star button */}
                          <button
                            onClick={e=>handleStar(repo._id,e)}
                            style={{display:'flex',alignItems:'center',gap:'4px',padding:'5px 10px',background:isStarred?'rgba(227,179,65,0.1)':'transparent',border:`1px solid ${isStarred?'rgba(227,179,65,0.3)':'rgba(255,255,255,0.09)'}`,borderRadius:'8px',color:isStarred?'#e3b341':'rgba(255,255,255,0.4)',fontSize:'11px',cursor:'pointer',fontFamily:'monospace',transition:'all .15s'}}
                            onMouseEnter={e=>{ if(!isStarred){e.currentTarget.style.borderColor='rgba(227,179,65,0.3)';e.currentTarget.style.color='#e3b341'} }}
                            onMouseLeave={e=>{ if(!isStarred){e.currentTarget.style.borderColor='rgba(255,255,255,0.09)';e.currentTarget.style.color='rgba(255,255,255,0.4)'} }}
                          >
                            {isStarred ? '★' : '☆'} Star
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )
          }
        </main>

        {/* ── Right sidebar ── */}
        <aside>
          <p style={{fontSize:'11px',fontWeight:600,color:'rgba(255,255,255,0.3)',textTransform:'uppercase',letterSpacing:'0.1em',marginBottom:'12px',fontFamily:'monospace'}}>Your stats</p>
          <div style={{display:'flex',flexDirection:'column',gap:'8px',marginBottom:'24px'}}>
            {[
              {label:'Repositories', value:repositories.length, color:'#58a6ff'},
              {label:'Commits',      value:247,                  color:'#39d353'},
              {label:'Stars earned', value:18,                   color:'#e3b341'},
              {label:'Open issues',  value:5,                    color:'#f85149'},
            ].map(s=>(
              <div key={s.label} style={{background:'#16181f',border:'1px solid rgba(255,255,255,0.07)',borderRadius:'10px',padding:'12px 14px',display:'flex',justifyContent:'space-between',alignItems:'center',transition:'border-color .2s'}}
                onMouseEnter={e=>e.currentTarget.style.borderColor='rgba(255,255,255,0.14)'}
                onMouseLeave={e=>e.currentTarget.style.borderColor='rgba(255,255,255,0.07)'}
              >
                <span style={{fontSize:'12px',color:'rgba(255,255,255,0.4)',fontFamily:'monospace'}}>{s.label}</span>
                <span style={{fontFamily:'monospace',fontWeight:700,fontSize:'18px',color:s.color}}>{s.value}</span>
              </div>
            ))}
          </div>

          <p style={{fontSize:'11px',fontWeight:600,color:'rgba(255,255,255,0.3)',textTransform:'uppercase',letterSpacing:'0.1em',marginBottom:'12px',fontFamily:'monospace'}}>Recent activity</p>
          <div style={{display:'flex',flexDirection:'column',gap:'6px',marginBottom:'24px'}}>
            {[
              {action:'Pushed to',  repo:'main',         time:'2h ago', color:'#39d353'},
              {action:'Opened issue',repo:'api-server',  time:'1d ago', color:'#f85149'},
              {action:'Merged PR',  repo:'frontend',     time:'3d ago', color:'#bc8cff'},
              {action:'Forked',     repo:'react-query',  time:'1w ago', color:'#58a6ff'},
            ].map((a,i)=>(
              <div key={i} style={{padding:'10px 12px',background:'#16181f',border:'1px solid rgba(255,255,255,0.07)',borderRadius:'8px',borderLeft:`2px solid ${a.color}`}}>
                <p style={{fontSize:'11px',color:'rgba(255,255,255,0.5)',lineHeight:1.4}}>{a.action} <span style={{color:'#58a6ff',fontFamily:'monospace'}}>{a.repo}</span></p>
                <p style={{fontSize:'10px',color:'rgba(255,255,255,0.2)',marginTop:'2px',fontFamily:'monospace'}}>{a.time}</p>
              </div>
            ))}
          </div>

          <p style={{fontSize:'11px',fontWeight:600,color:'rgba(255,255,255,0.3)',textTransform:'uppercase',letterSpacing:'0.1em',marginBottom:'12px',fontFamily:'monospace'}}>Upcoming events</p>
          <div style={{display:'flex',flexDirection:'column',gap:'6px'}}>
            {[
              {name:'ReactConf India',      date:'Apr 18', color:'#58a6ff'},
              {name:'Open Source Summit',   date:'May 3',  color:'#39d353'},
              {name:'NodeJS Meetup',        date:'May 12', color:'#bc8cff'},
            ].map(ev=>(
              <div key={ev.name} style={{background:'#16181f',border:'1px solid rgba(255,255,255,0.07)',borderLeft:`2px solid ${ev.color}`,borderRadius:'8px',padding:'10px 12px'}}>
                <p style={{fontSize:'12px',fontWeight:500,color:'#c9d1d9',marginBottom:'2px'}}>{ev.name}</p>
                <p style={{fontSize:'11px',color:'rgba(255,255,255,0.3)',fontFamily:'monospace'}}>{ev.date}</p>
              </div>
            ))}
          </div>
        </aside>
      </div>

      {showModal && (
        <NewRepoModal
          onClose={()=>setShowModal(false)}
          onCreate={repo=>setRepositories(p=>[...p,repo])}
        />
      )}

      <style>{`
        @keyframes shimmer {
          0%   { background-position: -200% center }
          100% { background-position:  200% center }
        }
      `}</style>
    </>
  )
}

export default Dashboard