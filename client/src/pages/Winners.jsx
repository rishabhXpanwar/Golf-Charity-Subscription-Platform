import { useState, useEffect } from 'react'
import { getUserWinnings } from '../services/winnerService'

function Winners() {
  const [winnings, setWinnings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadWinnings()
  }, [])

  const loadWinnings = async () => {
    try {
      const { data } = await getUserWinnings()
      setWinnings(data)
    } catch (err) {
      console.error('Failed to load winnings')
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

  const totalWon = winnings.reduce((sum, w) => sum + w.amount, 0)
  const paidOut = winnings.filter(w => w.status === 'paid').reduce((sum, w) => sum + w.amount, 0)

  return (
    <div className="container" style={{ padding: '2rem 0' }}>
      <div className="page-header" style={{ marginBottom: '2rem' }}>
        <h1 className="page-title">My Winnings</h1>
        <p className="page-subtitle">Track your prizes and payouts</p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '1.5rem',
        marginBottom: '2rem'
      }}>
        <div className="card" style={{ padding: '1.5rem', textAlign: 'center' }}>
          <p style={{ color: 'var(--gray-600)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Total Won</p>
          <p style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--success)' }}>
            ${totalWon.toFixed(2)}
          </p>
        </div>
        <div className="card" style={{ padding: '1.5rem', textAlign: 'center' }}>
          <p style={{ color: 'var(--gray-600)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Paid Out</p>
          <p style={{ fontSize: '2rem', fontWeight: 700 }}>
            ${paidOut.toFixed(2)}
          </p>
        </div>
        <div className="card" style={{ padding: '1.5rem', textAlign: 'center' }}>
          <p style={{ color: 'var(--gray-600)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Pending</p>
          <p style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--warning)' }}>
            ${(totalWon - paidOut).toFixed(2)}
          </p>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 style={{ fontWeight: 600 }}>Winnings History</h3>
        </div>
        <div className="card-body">
          {winnings.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--gray-500)' }}>
              <p style={{ marginBottom: '0.5rem' }}>No winnings yet</p>
              <p style={{ fontSize: '0.875rem' }}>Enter scores and subscribe to participate in draws</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {winnings.map(winning => (
                <div key={winning._id} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '1rem',
                  background: 'var(--gray-50)',
                  borderRadius: '0.75rem'
                }}>
                  <div>
                    <p style={{ fontWeight: 600, marginBottom: '0.25rem' }}>
                      ${winning.amount.toFixed(2)}
                    </p>
                    <p style={{ fontSize: '0.875rem', color: 'var(--gray-500)' }}>
                      {winning.matchType} • {winning.drawId?.month || 'Draw'}
                    </p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span className={`badge ${
                      winning.status === 'paid' ? 'badge-success' : 
                      winning.status === 'verified' ? 'badge-primary' : 
                      winning.status === 'rejected' ? 'badge-error' : 'badge-warning'
                    }`}>
                      {winning.status}
                    </span>
                    <p style={{ fontSize: '0.75rem', color: 'var(--gray-500)', marginTop: '0.5rem' }}>
                      {new Date(winning.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Winners
