import { useState, useEffect } from 'react'
import { getDraws } from '../services/drawService'

function Draws() {
  const [draws, setDraws] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDraws()
  }, [])

  const loadDraws = async () => {
    try {
      const { data } = await getDraws()
      setDraws(data)
    } catch (err) {
      console.error('Failed to load draws')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="spinner"></div>
      </div>
    )
  }

  return (
    <div className="container" style={{ padding: '2rem 0' }}>
      <div className="page-header" style={{ marginBottom: '2rem', textAlign: 'center' }}>
        <h1 className="page-title">Past Draws</h1>
        <p className="page-subtitle">View historical draw results and winners</p>
      </div>

      <div style={{ display: 'grid', gap: '1.5rem' }}>
        {draws.map(draw => (
          <div key={draw._id} className="card" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.25rem' }}>
                  {draw.month}
                </h3>
                <span className={`badge ${draw.status === 'published' ? 'badge-success' : 'badge-warning'}`}>
                  {draw.status}
                </span>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ fontSize: '0.875rem', color: 'var(--gray-500)' }}>Prize Pool</p>
                <p style={{ fontSize: '1.5rem', fontWeight: 700 }}>
                  ${draw.prizePool?.total?.toFixed(2) || '0.00'}
                </p>
              </div>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <p style={{ fontSize: '0.875rem', color: 'var(--gray-500)', marginBottom: '0.5rem' }}>
                Winning Numbers
              </p>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                {draw.winningNumbers?.map((num, idx) => (
                  <div key={idx} style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '50%',
                    background: 'var(--gradient-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    color: 'white',
                    fontSize: '1.125rem'
                  }}>
                    {num}
                  </div>
                ))}
              </div>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '1rem',
              marginBottom: '1rem'
            }}>
              <div style={{ padding: '1rem', background: 'var(--gray-50)', borderRadius: '0.5rem', textAlign: 'center' }}>
                <p style={{ fontSize: '0.75rem', color: 'var(--gray-500)', marginBottom: '0.25rem' }}>3-Match Pool</p>
                <p style={{ fontWeight: 600 }}>${draw.prizePool?.threeMatch?.toFixed(2) || '0.00'}</p>
              </div>
              <div style={{ padding: '1rem', background: 'var(--gray-50)', borderRadius: '0.5rem', textAlign: 'center' }}>
                <p style={{ fontSize: '0.75rem', color: 'var(--gray-500)', marginBottom: '0.25rem' }}>4-Match Pool</p>
                <p style={{ fontWeight: 600 }}>${draw.prizePool?.fourMatch?.toFixed(2) || '0.00'}</p>
              </div>
              <div style={{ padding: '1rem', background: 'var(--gray-50)', borderRadius: '0.5rem', textAlign: 'center' }}>
                <p style={{ fontSize: '0.75rem', color: 'var(--gray-500)', marginBottom: '0.25rem' }}>5-Match Jackpot</p>
                <p style={{ fontWeight: 600 }}>${draw.prizePool?.fiveMatch?.toFixed(2) || '0.00'}</p>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', color: 'var(--gray-500)' }}>
              <span>Participants: {draw.participantCount || 0}</span>
              <span>Type: {draw.drawType || 'random'}</span>
            </div>

            {draw.jackpotRollover > 0 && (
              <div style={{
                marginTop: '1rem',
                padding: '0.75rem',
                background: 'rgba(239, 68, 68, 0.1)',
                borderRadius: '0.5rem',
                color: 'var(--error)',
                fontSize: '0.875rem'
              }}>
                Jackpot Rollover: ${draw.jackpotRollover.toFixed(2)} - No 5-match winner
              </div>
            )}
          </div>
        ))}

        {draws.length === 0 && (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--gray-500)' }}>
            No draws have been published yet
          </div>
        )}
      </div>
    </div>
  )
}

export default Draws
