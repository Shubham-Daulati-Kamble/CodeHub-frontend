import React, { useState } from 'react'

const BASE = 'http://localhost:3002'

const tools = [
  { id:'names',  icon:'ti-wand',            label:'Name generator',  desc:'Describe your project → get 5 repo name ideas' },
  { id:'commit', icon:'ti-message-dots',    label:'Commit writer',   desc:'Describe your changes → get a commit message' },
  { id:'issue',  icon:'ti-bug',             label:'Issue analyzer',  desc:'Paste a bug → get severity, labels, and fix tips' },
  { id:'readme', icon:'ti-file-description',label:'README builder',  desc:'Name + description → full professional README' },
]

export default function AIToolkit() {
  const [open,    setOpen]    = useState(false)
  const [active,  setActive]  = useState('names')
  const [input1,  setInput1]  = useState('')
  const [input2,  setInput2]  = useState('')
  const [input3,  setInput3]  = useState('')
  const [result,  setResult]  = useState(null)
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')
  const [copied,  setCopied]  = useState(false)

  const reset = () => { setResult(null); setError(''); setInput1(''); setInput2(''); setInput3('') }

  const run = async () => {
    setLoading(true); setError(''); setResult(null)
    try {
      let endpoint, body
      if (active === 'names')  { endpoint = '/ai/repo-names';     body = { description: input1 } }
      if (active === 'commit') { endpoint = '/ai/commit-message'; body = { changes: input1 } }
      if (active === 'issue')  { endpoint = '/ai/analyze-issue';  body = { title: input1, description: input2 } }
      if (active === 'readme') { endpoint = '/ai/generate-readme';body = { name: input1, description: input2, language: input3 } }

      const res  = await fetch(`${BASE}${endpoint}`, {
        method: 'POST', headers: { 'Content-Type':'application/json' },
        body: JSON.stringify(body),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setResult(data)
    } catch(e) { setError(e.message) }
    finally    { setLoading(false) }
  }

  const copy = (text) => {
    navigator.clipboard.writeText(text)
    setCopied(true); setTimeout(() => setCopied(false), 1500)
  }

  const s = {
    overlay: { position:'fixed', inset:0, background:'rgba(0,0,0,0.6)', zIndex:8888, display:'flex', alignItems:'center', justifyContent:'center', backdropFilter:'blur(4px)' },
    modal:   { background:'#0f1014', border:'1px solid rgba(255,255,255,.1)', borderRadius:'16px', width:'540px', maxWidth:'95vw', maxHeight:'85vh', overflow:'hidden', display:'flex', flexDirection:'column' },
    hdr:     { background:'linear-gradient(135deg,#0e2a14,#0a1a0e)', borderBottom:'1px solid rgba(57,211,83,.15)', padding:'14px 18px', display:'flex', alignItems:'center', justifyContent:'space-between' },
    hdrTitle:{ fontFamily:'monospace', fontWeight:700, fontSize:'15px', color:'#fff' },
    tabs:    { display:'flex', gap:'6px', padding:'12px 18px', borderBottom:'1px solid rgba(255,255,255,.07)', flexWrap:'wrap' },
    tabBtn:  (id) => ({ padding:'5px 10px', borderRadius:'6px', border:'none', cursor:'pointer', fontSize:'12px', fontFamily:'monospace', transition:'all .15s', background: active===id ? 'rgba(57,211,83,.15)' : 'transparent', color: active===id ? '#39d353' : 'rgba(255,255,255,.5)', borderBottom: active===id ? '1.5px solid #39d353' : '1.5px solid transparent' }),
    body:    { padding:'18px', overflowY:'auto', flex:1 },
    label:   { display:'block', fontSize:'11px', color:'rgba(255,255,255,.5)', fontFamily:'monospace', marginBottom:'5px' },
    input:   { display:'block', width:'100%', padding:'9px 12px', background:'#16181f', border:'1px solid rgba(255,255,255,.09)', borderRadius:'8px', color:'#c9d1d9', fontSize:'13px', outline:'none', marginBottom:'10px', fontFamily:'inherit', transition:'border-color .2s', boxSizing:'border-box' },
    runBtn:  { width:'100%', padding:'10px', background:'linear-gradient(135deg,#1a7f37,#39d353)', color:'#fff', border:'none', borderRadius:'8px', fontSize:'13px', fontWeight:600, cursor:'pointer', fontFamily:'monospace', transition:'opacity .2s' },
    result:  { background:'#16181f', border:'1px solid rgba(57,211,83,.2)', borderRadius:'8px', padding:'14px', marginTop:'12px' },
  }

  const tool = tools.find(t => t.id === active)

  return (
    <>
      <button onClick={() => setOpen(true)} style={{ display:'flex', alignItems:'center', gap:'6px', padding:'7px 14px', background:'rgba(57,211,83,.08)', border:'1px solid rgba(57,211,83,.25)', borderRadius:'8px', color:'#39d353', fontSize:'12px', fontWeight:600, cursor:'pointer', fontFamily:'monospace', transition:'all .2s' }} onMouseEnter={e=>e.currentTarget.style.background='rgba(57,211,83,.15)'} onMouseLeave={e=>e.currentTarget.style.background='rgba(57,211,83,.08)'}>
        ✨ AI Tools
      </button>

      {open && (
        <div style={s.overlay} onClick={e => { if(e.target===e.currentTarget){setOpen(false);reset()} }}>
          <div style={s.modal}>
            <div style={s.hdr}>
              <span style={s.hdrTitle}>✨ Code<span style={{color:'#39d353'}}>Hub</span> AI Tools</span>
              <button onClick={()=>{setOpen(false);reset()}} style={{background:'none',border:'none',color:'rgba(255,255,255,.5)',cursor:'pointer',fontSize:'18px',lineHeight:1}}>×</button>
            </div>

            <div style={s.tabs}>
              {tools.map(t => (
                <button key={t.id} style={s.tabBtn(t.id)} onClick={()=>{setActive(t.id);reset()}}>
                  <i className={`ti ${t.icon}`} aria-hidden="true"/> {t.label}
                </button>
              ))}
            </div>

            <div style={s.body}>
              <p style={{fontSize:'12px',color:'rgba(255,255,255,.4)',marginBottom:'14px',lineHeight:1.5}}>{tool.desc}</p>

              {(active==='names') && (
                <>
                  <label style={s.label}>What does your project do?</label>
                  <textarea value={input1} onChange={e=>setInput1(e.target.value)} placeholder="e.g. A REST API for managing student grades with authentication" rows={3} style={{...s.input, resize:'vertical'}}/>
                </>
              )}
              {(active==='commit') && (
                <>
                  <label style={s.label}>What changes did you make?</label>
                  <textarea value={input1} onChange={e=>setInput1(e.target.value)} placeholder="e.g. Added password reset flow with email verification and JWT tokens" rows={3} style={{...s.input, resize:'vertical'}}/>
                </>
              )}
              {(active==='issue') && (
                <>
                  <label style={s.label}>Issue title</label>
                  <input value={input1} onChange={e=>setInput1(e.target.value)} placeholder="Login button not working on mobile" style={s.input}/>
                  <label style={s.label}>Description (optional)</label>
                  <textarea value={input2} onChange={e=>setInput2(e.target.value)} placeholder="When I tap login on iOS Safari, nothing happens. Works fine on desktop." rows={3} style={{...s.input, resize:'vertical'}}/>
                </>
              )}
              {(active==='readme') && (
                <>
                  <label style={s.label}>Repository name</label>
                  <input value={input1} onChange={e=>setInput1(e.target.value)} placeholder="my-awesome-project" style={s.input}/>
                  <label style={s.label}>What does it do?</label>
                  <textarea value={input2} onChange={e=>setInput2(e.target.value)} placeholder="A full-stack web app for tracking daily habits" rows={2} style={{...s.input, resize:'vertical'}}/>
                  <label style={s.label}>Main language</label>
                  <input value={input3} onChange={e=>setInput3(e.target.value)} placeholder="JavaScript" style={s.input}/>
                </>
              )}

              <button onClick={run} disabled={loading || !input1.trim()} style={{...s.runBtn, opacity: loading||!input1.trim() ? 0.5:1}}>
                {loading ? '⏳ Generating...' : '✨ Generate with AI'}</button>

              {error && <div style={{color:'#f85149',fontSize:'12px',marginTop:'10px',padding:'8px 12px',background:'rgba(248,81,73,.08)',borderRadius:'6px'}}>⚠ {error}</div>}

              {result && (
                <div style={s.result}>
                  {result.names && (
                    <>
                      <p style={{fontSize:'11px',color:'rgba(57,211,83,.7)',marginBottom:'8px',fontFamily:'monospace'}}>Choose a name:</p>
                      {result.names.map(n => (
                        <div key={n} onClick={()=>copy(n)} style={{padding:'8px 12px',background:'rgba(57,211,83,.06)',border:'1px solid rgba(57,211,83,.15)',borderRadius:'6px',marginBottom:'6px',fontFamily:'monospace',fontSize:'13px',color:'#39d353',cursor:'pointer',transition:'background .15s'}} onMouseEnter={e=>e.currentTarget.style.background='rgba(57,211,83,.12)'} onMouseLeave={e=>e.currentTarget.style.background='rgba(57,211,83,.06)'}>{n}</div>
                      ))}
                    </>
                  )}
                  {result.message && (
                    <>
                      <p style={{fontSize:'11px',color:'rgba(57,211,83,.7)',marginBottom:'6px',fontFamily:'monospace'}}>Commit message:</p>
                      <div style={{padding:'10px 12px',background:'rgba(57,211,83,.06)',border:'1px solid rgba(57,211,83,.15)',borderRadius:'6px',fontFamily:'monospace',fontSize:'13px',color:'#c9d1d9',cursor:'pointer'}} onClick={()=>copy(result.message)}>{result.message}<br/><span style={{fontSize:'10px',color:'rgba(57,211,83,.5)',marginTop:'4px',display:'block'}}>{copied ? '✓ Copied!' : 'Click to copy'}</span></div>
                    </>
                  )}
                  {result.analysis && (
                    <div style={{fontSize:'12px',color:'#c9d1d9',lineHeight:1.7}}>
                      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'8px',marginBottom:'10px'}}>
                        {[['Severity', result.analysis.severity],['Type',result.analysis.type],['Priority',`${result.analysis.priority}/5`]].map(([k,v])=>(
                          <div key={k} style={{padding:'8px 10px',background:'rgba(255,255,255,.04)',borderRadius:'6px'}}>
                            <p style={{fontSize:'10px',color:'rgba(255,255,255,.4)',marginBottom:'2px',fontFamily:'monospace'}} >{k}</p>
                            <p style={{fontWeight:500,color: result.analysis.severity==='critical'&&k==='Severity'?'#f85149':result.analysis.severity==='high'&&k==='Severity'?'#ffa657':'#c9d1d9'}}>{v}</p>
                          </div>
                        ))}
                      </div>
                      <p style={{marginBottom:'6px'}}><strong style={{color:'rgba(255,255,255,.6)'}}>Summary:</strong> {result.analysis.summary}</p>
                      <p style={{marginBottom:'8px'}}><strong style={{color:'rgba(255,255,255,.6)'}}>Suggested fix:</strong> {result.analysis.suggestedFix}</p>
                      <div style={{display:'flex',flexWrap:'wrap',gap:'5px'}}>{(result.analysis.labels||[]).map(l=>(<span key={l} style={{padding:'2px 8px',background:'rgba(88,166,255,.1)',border:'1px solid rgba(88,166,255,.25)',borderRadius:'20px',fontSize:'11px',color:'#58a6ff',fontFamily:'monospace'}}>{l}</span>))}</div>
                    </div>
                  )}
                  {result.readme && (
                    <>
                      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'8px'}}>
                        <p style={{fontSize:'11px',color:'rgba(57,211,83,.7)',fontFamily:'monospace'}}>README.md generated</p>
                        <button onClick={()=>copy(result.readme)} style={{padding:'4px 10px',background:'rgba(57,211,83,.1)',border:'1px solid rgba(57,211,83,.3)',borderRadius:'5px',color:'#39d353',fontSize:'11px',cursor:'pointer',fontFamily:'monospace'}}>{copied?'✓ Copied':'Copy all'}</button>
                      </div>
                      <pre style={{fontSize:'11px',color:'#c9d1d9',overflowX:'auto',maxHeight:'200px',overflowY:'auto',lineHeight:1.6,background:'rgba(255,255,255,.02)',padding:'8px',borderRadius:'4px'}}>{result.readme}</pre>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}