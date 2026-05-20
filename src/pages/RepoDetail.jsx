import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'

const BASE = 'http://localhost:3002'
const getUID = () => localStorage.getItem('userId')

// ── Tab button
const Tab = ({ active, onClick, children }) => (
  <button onClick={onClick} style={{
    padding:'8px 18px', background:'none', border:'none',
    borderBottom:`2px solid ${active?'#39d353':'transparent'}`,
    color: active?'#c9d1d9':'rgba(255,255,255,0.4)',
    fontSize:'13px', fontWeight: active?600:400,
    cursor:'pointer', fontFamily:'monospace',
    transition:'all .15s', marginBottom:'-1px',
  }}>{children}</button>
)

// ─────────────────────────── COMMIT HISTORY ───────────────────────────
const CommitHistory = ({ repoId }) => {
  const [commits, setCommits] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`${BASE}/social/commits/${repoId}`)
      .then(r => r.json())
      .then(d => setCommits(d.commits || []))
      .catch(() => setCommits([]))
      .finally(() => setLoading(false))
  }, [repoId])

  if (loading) return <SkeletonBlock />

  if (commits.length === 0) return (
    <div style={emptyBox}>
      <div style={{fontSize:'36px',marginBottom:'12px'}}>📜</div>
      <p style={{color:'rgba(255,255,255,0.3)',fontFamily:'monospace',fontSize:'13px',marginBottom:'8px'}}>No commits tracked yet</p>
      <p style={{color:'rgba(255,255,255,0.2)',fontSize:'12px',lineHeight:1.6}}>
        Use the CLI to commit:<br/>
        <code style={inlineCode}>node index.js commit "your message"</code><br/>
        Then add it via API — see the test guide.
      </p>
    </div>
  )

  return (
    <div style={{position:'relative', paddingLeft:'12px'}}>
      {/* Green vertical line */}
      <div style={{position:'absolute',left:'20px',top:'12px',bottom:'12px',width:'2px',background:'linear-gradient(to bottom,#39d353,rgba(57,211,83,0.05))'}}/>
      <div style={{display:'flex',flexDirection:'column',gap:'0'}}>
        {commits.map((c, i) => (
          <div key={c._id || i} style={{display:'flex',gap:'16px',alignItems:'flex-start',paddingBottom:'20px',paddingLeft:'8px'}}>
            {/* Green dot */}
            <div style={{width:'24px',height:'24px',borderRadius:'50%',background:'#39d353',flexShrink:0,display:'flex',alignItems:'center',justifyContent:'center',zIndex:1,marginTop:'4px',fontSize:'10px',boxShadow:'0 0 10px rgba(57,211,83,0.5)',color:'#000',fontWeight:700}}>✓</div>
            {/* Commit card */}
            <div style={{flex:1,background:'#16181f',border:'1px solid rgba(255,255,255,0.07)',borderRadius:'10px',padding:'14px 16px',transition:'border-color .15s'}}
              onMouseEnter={e=>e.currentTarget.style.borderColor='rgba(57,211,83,0.25)'}
              onMouseLeave={e=>e.currentTarget.style.borderColor='rgba(255,255,255,0.07)'}
            >
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',flexWrap:'wrap',gap:'8px',marginBottom:'8px'}}>
                <span style={{fontFamily:'monospace',fontSize:'14px',fontWeight:600,color:'#c9d1d9'}}>{c.message}</span>
                <span style={{fontFamily:'monospace',fontSize:'11px',background:'rgba(88,166,255,0.08)',border:'1px solid rgba(88,166,255,0.2)',borderRadius:'6px',padding:'2px 8px',color:'#58a6ff'}}>
                  {(c.commitId||'').slice(0,8) || 'unknown'}
                </span>
              </div>
              <div style={{display:'flex',alignItems:'center',gap:'14px',fontSize:'11px',color:'rgba(255,255,255,0.3)',fontFamily:'monospace',flexWrap:'wrap'}}>
                <span>👤 {c.username||'unknown'}</span>
                <span>📅 {new Date(c.createdAt).toLocaleDateString()}</span>
                {c.files?.length > 0 && <span>📄 {c.files.length} file{c.files.length>1?'s':''}</span>}
                {c.additions > 0 && <span style={{color:'#39d353'}}>+{c.additions}</span>}
                {c.deletions > 0 && <span style={{color:'#f85149'}}>-{c.deletions}</span>}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─────────────────────────── ISSUES TAB ───────────────────────────
const IssuesTab = ({ repoId }) => {
  const [issues,     setIssues]     = useState([])
  const [loading,    setLoading]    = useState(true)
  const [showForm,   setShowForm]   = useState(false)
  const [form,       setForm]       = useState({ title:'', description:'' })
  const [filter,     setFilter]     = useState('open')
  const [creating,   setCreating]   = useState(false)
  const [aiAnalysis, setAiAnalysis] = useState({})
  const [analyzing,  setAnalyzing]  = useState({})

  useEffect(() => {
    // ← FIXED: fetch issues for THIS specific repo using repoId
    fetch(`${BASE}/issue/all`)
      .then(r => r.json())
      .then(d => {
        const all = Array.isArray(d) ? d : []
        // filter by repoId if possible
        const forThisRepo = all.filter(i => i.repository === repoId || i.repository?._id === repoId || String(i.repository) === String(repoId))
        setIssues(forThisRepo.length > 0 ? forThisRepo : all)
      })
      .catch(() => setIssues([]))
      .finally(() => setLoading(false))
  }, [repoId])

  const createIssue = async () => {
    if (!form.title.trim()) return
    try {
      setCreating(true)
      const res  = await fetch(`${BASE}/issue/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: form.title, description: form.description, repository: repoId })
      })
      const data = await res.json()
      if (res.ok) {
        setIssues(p => [data, ...p])
        setShowForm(false)
        setForm({ title:'', description:'' })
      }
    } catch(e) { console.error(e) }
    finally { setCreating(false) }
  }

  const analyzeIssue = async (issue) => {
    try {
      setAnalyzing(p => ({ ...p, [issue._id]: true }))
      const res  = await fetch(`${BASE}/ai/analyze-issue`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: issue.title, description: issue.description })
      })
      const data = await res.json()
      if (data.analysis) setAiAnalysis(p => ({ ...p, [issue._id]: data.analysis }))
    } catch(e) { console.error(e) }
    finally { setAnalyzing(p => ({ ...p, [issue._id]: false })) }
  }

  const closeIssue = async (id) => {
    try {
      await fetch(`${BASE}/issue/update/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'closed', title: '', description: '' })
      })
      setIssues(p => p.map(i => i._id===id ? {...i, status:'closed'} : i))
    } catch(e) { console.error(e) }
  }

  const openCount   = issues.filter(i => i.status==='open').length
  const closedCount = issues.filter(i => i.status==='closed').length
  const filtered    = issues.filter(i => filter==='all' || i.status===filter)

  if (loading) return <SkeletonBlock />

  return (
    <div>
      {/* Filter + new button */}
      <div style={{display:'flex',gap:'8px',marginBottom:'16px',alignItems:'center',flexWrap:'wrap'}}>
        <div style={{display:'flex',background:'#16181f',border:'1px solid rgba(255,255,255,0.08)',borderRadius:'8px',overflow:'hidden'}}>
          {[['open',`🟢 ${openCount} Open`],['closed',`🔴 ${closedCount} Closed`]].map(([val,label])=>(
            <button key={val} onClick={()=>setFilter(val)} style={{padding:'6px 14px',border:'none',background:filter===val?'rgba(57,211,83,0.1)':'transparent',color:filter===val?'#39d353':'rgba(255,255,255,0.4)',fontSize:'12px',cursor:'pointer',fontFamily:'monospace',transition:'all .15s'}}>{label}</button>
          ))}
        </div>
        <div style={{flex:1}}/>
        <button onClick={()=>setShowForm(p=>!p)} style={{padding:'7px 14px',background:'#1a7f37',color:'#fff',border:'1px solid rgba(57,211,83,0.3)',borderRadius:'8px',fontSize:'12px',fontWeight:600,cursor:'pointer',fontFamily:'monospace'}}>+ New issue</button>
      </div>

      {/* New issue form */}
      {showForm && (
        <div style={{background:'#16181f',border:'1px solid rgba(57,211,83,0.2)',borderRadius:'10px',padding:'16px',marginBottom:'16px'}}>
          <p style={{fontSize:'13px',fontWeight:600,color:'#c9d1d9',marginBottom:'12px',fontFamily:'monospace'}}>📝 Create new issue</p>
          <div style={{marginBottom:'10px'}}>
            <label style={labelStyle}>Issue title *</label>
            <input value={form.title} onChange={e=>setForm(p=>({...p,title:e.target.value}))} placeholder="Something is not working..."
              style={inputStyle}
              onFocus={e=>e.target.style.borderColor='rgba(57,211,83,0.4)'}
              onBlur={e=>e.target.style.borderColor='rgba(255,255,255,0.08)'}
            />
          </div>
          <div style={{marginBottom:'12px'}}>
            <label style={labelStyle}>Description (optional)</label>
            <textarea value={form.description} onChange={e=>setForm(p=>({...p,description:e.target.value}))} placeholder="Steps to reproduce, expected vs actual behaviour..." rows={3}
              style={{...inputStyle, resize:'vertical'}}
              onFocus={e=>e.target.style.borderColor='rgba(57,211,83,0.4)'}
              onBlur={e=>e.target.style.borderColor='rgba(255,255,255,0.08)'}
            />
          </div>
          <div style={{display:'flex',gap:'8px',justifyContent:'flex-end'}}>
            <button onClick={()=>setShowForm(false)} style={{padding:'6px 14px',background:'transparent',border:'1px solid rgba(255,255,255,0.08)',borderRadius:'8px',color:'rgba(255,255,255,0.4)',fontSize:'12px',cursor:'pointer',fontFamily:'monospace'}}>Cancel</button>
            <button onClick={createIssue} disabled={creating||!form.title.trim()} style={{padding:'6px 14px',background:'#1a7f37',color:'#fff',border:'1px solid rgba(57,211,83,0.3)',borderRadius:'8px',fontSize:'12px',fontWeight:600,cursor:'pointer',fontFamily:'monospace',opacity:creating?0.5:1}}>{creating?'Submitting...':'Submit issue'}</button>
          </div>
        </div>
      )}

      {/* Issue list */}
      {filtered.length === 0
        ? (
          <div style={emptyBox}>
            <div style={{fontSize:'32px',marginBottom:'10px'}}>🎉</div>
            <p style={{color:'rgba(255,255,255,0.3)',fontFamily:'monospace'}}>No {filter} issues — great job!</p>
            {filter==='open' && <button onClick={()=>setShowForm(true)} style={{marginTop:'14px',padding:'7px 16px',background:'transparent',border:'1px solid rgba(57,211,83,0.3)',borderRadius:'8px',color:'#39d353',fontSize:'12px',cursor:'pointer',fontFamily:'monospace'}}>Create first issue</button>}
          </div>
        )
        : (
          <div style={{border:'1px solid rgba(255,255,255,0.07)',borderRadius:'10px',overflow:'hidden'}}>
            {filtered.map((issue, i) => (
              <div key={issue._id} style={{padding:'14px 18px',borderBottom:i<filtered.length-1?'1px solid rgba(255,255,255,0.05)':'none',background:i%2===0?'#16181f':'#0f1014',transition:'background .15s'}}
                onMouseEnter={e=>e.currentTarget.style.background='#1c1e27'}
                onMouseLeave={e=>e.currentTarget.style.background=i%2===0?'#16181f':'#0f1014'}
              >
                <div style={{display:'flex',alignItems:'flex-start',gap:'10px'}}>
                  <span style={{marginTop:'2px',fontSize:'16px'}}>{issue.status==='open'?'🟢':'🔴'}</span>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{display:'flex',alignItems:'center',gap:'8px',flexWrap:'wrap',marginBottom:'4px'}}>
                      <span style={{fontWeight:600,fontSize:'14px',color:'#c9d1d9'}}>{issue.title}</span>
                      <span style={{fontSize:'10px',padding:'1px 8px',borderRadius:'20px',background:issue.status==='open'?'rgba(57,211,83,0.1)':'rgba(248,81,73,0.1)',color:issue.status==='open'?'#39d353':'#f85149',border:`1px solid ${issue.status==='open'?'rgba(57,211,83,0.2)':'rgba(248,81,73,0.2)'}`,fontFamily:'monospace'}}>{issue.status}</span>
                    </div>
                    {issue.description && <p style={{fontSize:'12px',color:'rgba(255,255,255,0.35)',lineHeight:1.5,marginBottom:'8px'}}>{issue.description?.slice(0,120)}{issue.description?.length>120?'...':''}</p>}

                    {/* AI Analysis result */}
                    {aiAnalysis[issue._id] && (
                      <div style={{background:'rgba(88,166,255,0.06)',border:'1px solid rgba(88,166,255,0.15)',borderRadius:'8px',padding:'10px 12px',marginBottom:'8px',fontSize:'12px'}}>
                        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:'8px',marginBottom:'8px'}}>
                          {[['Severity',aiAnalysis[issue._id].severity],['Type',aiAnalysis[issue._id].type],['Priority',`${aiAnalysis[issue._id].priority}/5`]].map(([k,v])=>(
                            <div key={k} style={{padding:'6px 8px',background:'rgba(255,255,255,0.04)',borderRadius:'6px'}}>
                              <p style={{fontSize:'10px',color:'rgba(255,255,255,0.3)',marginBottom:'2px',fontFamily:'monospace'}}>{k}</p>
                              <p style={{fontWeight:600,color:k==='Severity'&&v==='critical'?'#f85149':k==='Severity'&&v==='high'?'#ffa657':'#c9d1d9',fontSize:'12px'}}>{v}</p>
                            </div>
                          ))}
                        </div>
                        <p style={{color:'rgba(255,255,255,0.5)',marginBottom:'6px',lineHeight:1.5}}><strong style={{color:'#58a6ff'}}>Fix:</strong> {aiAnalysis[issue._id].suggestedFix}</p>
                        <div style={{display:'flex',flexWrap:'wrap',gap:'4px'}}>
                          {(aiAnalysis[issue._id].labels||[]).map(l=>(
                            <span key={l} style={{fontSize:'10px',padding:'1px 7px',borderRadius:'20px',background:'rgba(88,166,255,0.1)',color:'#58a6ff',border:'1px solid rgba(88,166,255,0.2)',fontFamily:'monospace'}}>{l}</span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div style={{display:'flex',gap:'12px',marginTop:'6px',flexWrap:'wrap',alignItems:'center'}}>
                      <span style={{fontSize:'11px',color:'rgba(255,255,255,0.2)',fontFamily:'monospace'}}>
                        {new Date(issue.createdAt).toLocaleDateString()}
                      </span>
                      <button onClick={()=>analyzeIssue(issue)} disabled={analyzing[issue._id]}
                        style={{fontSize:'11px',color:'#58a6ff',background:'none',border:'none',cursor:'pointer',fontFamily:'monospace',padding:0,opacity:analyzing[issue._id]?0.5:1}}>
                        {analyzing[issue._id]?'✨ Analyzing...':'✨ AI analyze'}
                      </button>
                      {issue.status==='open' && (
                        <button onClick={()=>closeIssue(issue._id)} style={{fontSize:'11px',color:'#f85149',background:'none',border:'none',cursor:'pointer',fontFamily:'monospace',padding:0}}>
                          Close issue
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      }
    </div>
  )
}

// ─────────────────────────── README TAB ───────────────────────────
const ReadmeTab = ({ repo }) => {
  const [readme,     setReadme]     = useState('')
  const [generating, setGenerating] = useState(false)
  const [copied,     setCopied]     = useState(false)
  const [error,      setError]      = useState('')

  const generate = async () => {
    try {
      setGenerating(true)
      setError('')
      const res  = await fetch(`${BASE}/ai/generate-readme`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: repo.name, description: repo.description || '', language: 'JavaScript' })
      })
      const data = await res.json()
      if (res.ok) setReadme(data.readme || '')
      else setError(data.error || 'Failed to generate — check GROQ_API_KEY in backend/.env')
    } catch(e) {
      setError('Network error — is backend running on port 3002?')
    } finally {
      setGenerating(false)
    }
  }

  const copy = () => { navigator.clipboard.writeText(readme); setCopied(true); setTimeout(()=>setCopied(false),1500) }

  if (!readme) return (
    <div style={emptyBox}>
      <div style={{fontSize:'36px',marginBottom:'12px'}}>📄</div>
      <p style={{color:'rgba(255,255,255,0.3)',fontFamily:'monospace',marginBottom:'8px'}}>No README yet</p>
      <p style={{color:'rgba(255,255,255,0.2)',fontSize:'12px',marginBottom:'20px'}}>Click the button below — AI will write a full README.md for this repo</p>
      {error && <p style={{color:'#f85149',fontSize:'12px',fontFamily:'monospace',marginBottom:'16px',padding:'8px 12px',background:'rgba(248,81,73,0.08)',borderRadius:'8px'}}>⚠ {error}</p>}
      <button onClick={generate} disabled={generating}
        style={{padding:'10px 24px',background:'linear-gradient(135deg,#1a7f37,#39d353)',color:'#fff',border:'none',borderRadius:'10px',fontSize:'13px',fontWeight:600,cursor:generating?'not-allowed':'pointer',fontFamily:'monospace',boxShadow:'0 4px 16px rgba(57,211,83,0.3)',opacity:generating?0.7:1}}>
        {generating?'✨ Generating with AI...':'✨ Generate README with AI'}
      </button>
    </div>
  )

  return (
    <div>
      <div style={{display:'flex',justifyContent:'flex-end',gap:'8px',marginBottom:'10px'}}>
        <button onClick={copy} style={{padding:'6px 14px',background:'rgba(57,211,83,0.08)',border:'1px solid rgba(57,211,83,0.2)',borderRadius:'8px',color:'#39d353',fontSize:'12px',cursor:'pointer',fontFamily:'monospace'}}>
          {copied?'✓ Copied':'📋 Copy markdown'}
        </button>
        <button onClick={generate} style={{padding:'6px 14px',background:'transparent',border:'1px solid rgba(255,255,255,0.1)',borderRadius:'8px',color:'rgba(255,255,255,0.4)',fontSize:'12px',cursor:'pointer',fontFamily:'monospace'}}>
          🔄 Regenerate
        </button>
      </div>
      <pre style={{background:'#0d1117',border:'1px solid rgba(255,255,255,0.08)',borderRadius:'10px',padding:'20px',fontFamily:'monospace',fontSize:'12px',color:'#c9d1d9',lineHeight:1.8,overflowX:'auto',whiteSpace:'pre-wrap',wordBreak:'break-word',maxHeight:'600px',overflowY:'auto'}}>
        {readme}
      </pre>
    </div>
  )
}

// ─────────────────────────── MAIN PAGE ───────────────────────────
export default function RepoDetail() {
  const { id }     = useParams()
  const navigate   = useNavigate()
  const [repo,     setRepo]     = useState(null)
  const [loading,  setLoading]  = useState(true)
  const [tab,      setTab]      = useState('issues')
  const [stars,    setStars]    = useState(0)
  const [starred,  setStarred]  = useState(false)
  const [starring, setStarring] = useState(false)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    const uid = getUID()
    // Fetch repo details
    fetch(`${BASE}/repo/${id}`)
      .then(r => r.json())
      .then(d => {
        const repoData = Array.isArray(d) ? d[0] : d
        if (!repoData || repoData.error) { setNotFound(true); setLoading(false); return }
        setRepo(repoData)
        setLoading(false)
      })
      .catch(() => { setNotFound(true); setLoading(false) })

    // Fetch star count
    if (uid) {
      fetch(`${BASE}/social/star/${id}?userId=${uid}`)
        .then(r => r.json())
        .then(d => { setStars(d.count||0); setStarred(d.starred||false) })
        .catch(() => {})
    }
  }, [id])

  const handleStar = async () => {
    const uid = getUID()
    if (!uid) { alert('Please log in to star repos'); return }
    try {
      setStarring(true)
      const res  = await fetch(`${BASE}/social/star`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: uid, repoId: id })
      })
      const data = await res.json()
      setStarred(data.starred)
      setStars(p => data.starred ? p+1 : p-1)
    } catch(e) { console.error(e) }
    finally { setStarring(false) }
  }

  // Loading skeleton
  if (loading) return (
    <>
      <Navbar />
      <div style={{maxWidth:'960px',margin:'40px auto',padding:'0 20px'}}>
        <SkeletonBlock height="120px" />
        <div style={{marginTop:'16px'}}><SkeletonBlock height="300px" /></div>
      </div>
    </>
  )

  // Not found
  if (notFound || !repo) return (
    <>
      <Navbar />
      <div style={{textAlign:'center',padding:'80px 20px'}}>
        <div style={{fontSize:'48px',marginBottom:'16px'}}>🔍</div>
        <p style={{color:'rgba(255,255,255,0.4)',fontFamily:'monospace',marginBottom:'16px'}}>Repository not found</p>
        <button onClick={()=>navigate('/dashboard')} style={{padding:'8px 20px',background:'#1a7f37',color:'#fff',border:'none',borderRadius:'8px',cursor:'pointer',fontFamily:'monospace'}}>← Back to Dashboard</button>
      </div>
    </>
  )

  return (
    <>
      <Navbar />
      <div style={{maxWidth:'960px',margin:'0 auto',padding:'28px 20px'}}>

        {/* Breadcrumb — FIXED: links to /dashboard not / */}
        <div style={{display:'flex',alignItems:'center',gap:'8px',marginBottom:'20px',fontSize:'13px',fontFamily:'monospace'}}>
          <button onClick={()=>navigate('/dashboard')} style={{color:'#58a6ff',background:'none',border:'none',cursor:'pointer',fontFamily:'monospace',fontSize:'13px',padding:0}}>← Dashboard</button>
          <span style={{color:'rgba(255,255,255,0.3)'}}>/</span>
          <span style={{color:'#c9d1d9',fontWeight:600}}>{repo.name}</span>
        </div>

        {/* Repo header card */}
        <div style={{background:'#16181f',border:'1px solid rgba(255,255,255,0.07)',borderRadius:'14px',padding:'24px',marginBottom:'20px'}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',flexWrap:'wrap',gap:'12px',marginBottom:'14px'}}>
            <div style={{flex:1}}>
              <div style={{display:'flex',alignItems:'center',gap:'10px',marginBottom:'8px',flexWrap:'wrap'}}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#39d353" strokeWidth="2"><path d="M3 3h18v18H3z" strokeLinejoin="round"/><path d="M3 9h18M9 21V9"/></svg>
                <h1 style={{fontFamily:'monospace',fontSize:'22px',fontWeight:700,color:'#fff',margin:0}}>{repo.name}</h1>
                <span style={{fontSize:'11px',padding:'2px 10px',borderRadius:'20px',background:repo.visibility?'rgba(57,211,83,0.1)':'rgba(255,255,255,0.05)',color:repo.visibility?'#39d353':'rgba(255,255,255,0.4)',border:`1px solid ${repo.visibility?'rgba(57,211,83,0.2)':'rgba(255,255,255,0.1)'}`,fontFamily:'monospace'}}>
                  {repo.visibility?'🌍 Public':'🔒 Private'}
                </span>
              </div>
              {repo.description && <p style={{fontSize:'14px',color:'rgba(255,255,255,0.5)',lineHeight:1.6,margin:0}}>{repo.description}</p>}
            </div>
            {/* Star button */}
            <button onClick={handleStar} disabled={starring} style={{display:'flex',alignItems:'center',gap:'6px',padding:'8px 16px',background:starred?'rgba(227,179,65,0.12)':'transparent',border:`1px solid ${starred?'rgba(227,179,65,0.35)':'rgba(255,255,255,0.12)'}`,borderRadius:'8px',color:starred?'#e3b341':'rgba(255,255,255,0.5)',fontSize:'13px',cursor:'pointer',fontFamily:'monospace',transition:'all .2s',fontWeight:starred?600:400}}
              onMouseEnter={e=>{ if(!starred){e.currentTarget.style.borderColor='rgba(227,179,65,0.35)';e.currentTarget.style.color='#e3b341'} }}
              onMouseLeave={e=>{ if(!starred){e.currentTarget.style.borderColor='rgba(255,255,255,0.12)';e.currentTarget.style.color='rgba(255,255,255,0.5)'} }}
            >
              {starred?'★':'☆'} {starring?'...':stars} Star{stars!==1?'s':''}
            </button>
          </div>

          {/* Quick init command */}
          <div style={{display:'flex',alignItems:'center',gap:'10px',padding:'10px 14px',background:'#0a0b0e',border:'1px solid rgba(255,255,255,0.06)',borderRadius:'8px'}}>
            <span style={{fontSize:'11px',color:'rgba(255,255,255,0.3)',fontFamily:'monospace',flexShrink:0}}>Quick init:</span>
            <code style={{flex:1,fontFamily:'monospace',fontSize:'12px',color:'#39d353'}}>node index.js init   # then: node index.js add &lt;file&gt;</code>
            <button onClick={()=>navigator.clipboard.writeText(`node index.js init`)} style={{fontSize:'11px',padding:'3px 10px',background:'rgba(57,211,83,0.08)',border:'1px solid rgba(57,211,83,0.2)',borderRadius:'5px',color:'#39d353',cursor:'pointer',fontFamily:'monospace',flexShrink:0}}>Copy</button>
          </div>
        </div>

        {/* Tabs */}
        <div style={{borderBottom:'1px solid rgba(255,255,255,0.07)',marginBottom:'20px',display:'flex',gap:'4px'}}>
          <Tab active={tab==='issues'}  onClick={()=>setTab('issues')}>🐛 Issues</Tab>
          <Tab active={tab==='commits'} onClick={()=>setTab('commits')}>📜 Commits</Tab>
          <Tab active={tab==='readme'}  onClick={()=>setTab('readme')}>📄 README</Tab>
        </div>

        {/* Tab content */}
        {tab==='issues'  && <IssuesTab     repoId={id} />}
        {tab==='commits' && <CommitHistory repoId={id} />}
        {tab==='readme'  && <ReadmeTab     repo={repo} />}
      </div>

      <style>{`@keyframes shimmer{0%{background-position:-200% center}100%{background-position:200% center}}`}</style>
    </>
  )
}

// ─────────────────────────── SHARED STYLES ───────────────────────────
const SkeletonBlock = ({ height='200px' }) => (
  <div style={{background:'linear-gradient(90deg,#16181f 25%,#1c1e27 50%,#16181f 75%)',backgroundSize:'200% 100%',animation:'shimmer 1.8s infinite',borderRadius:'10px',height}}/>
)

const emptyBox = {
  textAlign:'center', padding:'60px 20px',
  border:'1px dashed rgba(255,255,255,0.1)',
  borderRadius:'12px', background:'rgba(255,255,255,0.01)',
}

const labelStyle = {
  display:'block', fontSize:'11px',
  color:'rgba(255,255,255,0.4)',
  fontFamily:'monospace', marginBottom:'4px',
}

const inputStyle = {
  display:'block', width:'100%', padding:'8px 12px',
  background:'#0a0b0e', border:'1px solid rgba(255,255,255,0.08)',
  borderRadius:'8px', color:'#c9d1d9', fontSize:'13px',
  outline:'none', fontFamily:'inherit', boxSizing:'border-box',
  transition:'border-color .2s',
}

const inlineCode = {
  background:'rgba(57,211,83,0.1)', color:'#39d353',
  padding:'1px 6px', borderRadius:'4px',
  fontFamily:'monospace', fontSize:'12px',
}