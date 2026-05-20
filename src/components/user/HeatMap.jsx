// 



import React, { useEffect, useState } from 'react'
import HeatMap from '@uiw/react-heat-map'

const generateActivityData = (startDate, endDate) => {
  const data = []
  let current = new Date(startDate)
  const end = new Date(endDate)
  while (current <= end) {
    if (Math.random() > 0.35) {
      data.push({
        date: current.toISOString().split('T')[0],
        count: Math.floor(Math.random() * 15),
      })
    }
    current.setDate(current.getDate() + 1)
  }
  return data
}

const panelColors = {
  0: '#0d1117',
  1: '#0e4429',
  2: '#006d32',
  3: '#26a641',
  4: '#39d353',
}

const HeatMapProfile = () => {
  const [activityData, setActivityData] = useState([])
  const totalContribs = activityData.reduce((sum, d) => sum + d.count, 0)
  const streak = Math.floor(Math.random() * 30) + 5

  useEffect(() => {
    const end = new Date()
    const start = new Date()
    start.setFullYear(start.getFullYear() - 1)
    setActivityData(generateActivityData(start.toISOString().split('T')[0], end.toISOString().split('T')[0]))
  }, [])

  return (
    <div style={{
      background: 'var(--surface)', border: '1px solid var(--border)',
      borderRadius: 'var(--radius-xl)', padding: '20px',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <p style={{ fontSize: '14px', fontWeight: 600, fontFamily: 'var(--font-mono)', marginBottom: '2px' }}>
            <span style={{ color: 'var(--green)' }}>{totalContribs}</span>
            <span style={{ color: 'var(--text-2)' }}> contributions</span>
            <span style={{ color: 'var(--text-3)' }}> in the last year</span>
          </p>
          <p style={{ fontSize: '12px', color: 'var(--text-3)', fontFamily: 'var(--font-mono)' }}>
            Current streak: <span style={{ color: 'var(--orange)' }}>{streak} days 🔥</span>
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: 'var(--text-3)', fontFamily: 'var(--font-mono)' }}>
          Less
          {Object.values(panelColors).map((c, i) => (
            <span key={i} style={{ width: '11px', height: '11px', borderRadius: '2px', background: c, display: 'inline-block', border: '1px solid rgba(255,255,255,0.05)' }} />
          ))}
          More
        </div>
      </div>

      {/* Heatmap */}
      <div style={{ overflowX: 'auto' }}>
        <HeatMap
          value={activityData}
          startDate={new Date(new Date().setFullYear(new Date().getFullYear() - 1))}
          weekLabels={['', 'Mon', '', 'Wed', '', 'Fri', '']}
          monthLabels={['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']}
          rectSize={12}
          space={3}
          rectProps={{ rx: 2 }}
          panelColors={panelColors}
          style={{ color: 'var(--text-3)', fontSize: '11px', fontFamily: 'var(--font-mono)' }}
        />
      </div>

      {/* Monthly summary bar */}
      <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid var(--border)' }}>
        <p style={{ fontSize: '11px', color: 'var(--text-3)', fontFamily: 'var(--font-mono)', marginBottom: '8px' }}>Monthly breakdown</p>
        <div style={{ display: 'flex', gap: '4px', alignItems: 'flex-end', height: '40px' }}>
          {['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map((m, i) => {
            const h = Math.floor(Math.random() * 100)
            return (
              <div key={m} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                <div title={`${m}: ${h}%`} style={{
                  width: '100%', height: `${h}%`, minHeight: '4px',
                  background: h > 70 ? 'var(--green)' : h > 40 ? '#006d32' : '#0e4429',
                  borderRadius: '2px 2px 0 0', transition: 'opacity 0.2s', cursor: 'default',
                }}
                  onMouseEnter={e => e.currentTarget.style.opacity = '0.7'}
                  onMouseLeave={e => e.currentTarget.style.opacity = '1'}
                />
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default HeatMapProfile
