import { useState, useEffect } from 'react'
import { getWinners, verifyWinner, markAsPaid } from '../../services/winnerService'

function AdminWinners() {
  const [winners, setWinners] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('')

  useEffect(() => {
    loadWinners()
  }, [statusFilter])

  const loadWinners = async () => {
    try {
      const params = { limit: 50 }
      if (statusFilter) params.status = statusFilter
      const { data } = await getWinners(params)
      setWinners(data.winners)
    } catch (err) {
      console.error('Failed to load winners')
    } finally {
      setLoading(false)
    }
  }

  const handleVerify = async (id, status, notes) => {
    try {
      await verifyWinner(id, { status, adminNotes: notes })
      loadWinners()
    } catch (err) {
      alert('Failed to update winner status')
    }
  }

  const handlePaid = async (id) => {
    const ref = prompt('Enter payout reference number:')
    if (!ref) return
    
    try {
      await markAsPaid(id, ref)
      loadWinners()
    } catch (err) {
      alert('Failed to mark as paid')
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
      <div className="page-header" style={{ marginBottom: '2rem' }}>
        <h1 className="page-title">Winner Management</h1>
        <p className="page-subtitle">Verify submissions and process payouts</p>
      </div>

      <div className="card" style={{ marginBottom: '1.5rem', padding: '1rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            onClick={() => setStatusFilter('')}
            className={`btn ${statusFilter === '' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
          >
            All
          </button>
          <button
            onClick={() => setStatusFilter('pending')}
            className={`btn ${statusFilter === 'pending' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
          >
            Pending
          </button>
          <button
            onClick={() => setStatusFilter('verified')}
            className={`btn ${statusFilter === 'verified' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
          >
            Verified
          </button>
          <button
            onClick={() => setStatusFilter('paid')}
            className={`btn ${statusFilter === 'paid' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
          >
            Paid
          </button>
          <button
            onClick={() => setStatusFilter('rejected')}
            className={`btn ${statusFilter === 'rejected' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
          >
            Rejected
          </button>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 style={{ fontWeight: 600 }}>Winners ({winners.length})</h3>
        </div>
        <div className="card-body">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {winners.map(winner => (
              <div key={winner._id} style={{
                padding: '1rem',
                background: 'var(--gray-50)',
                borderRadius: '0.75rem'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <div>
                    <p style={{ fontWeight: 600, marginBottom: '0.25rem' }}>
                      {winner.userId?.firstName} {winner.userId?.lastName}
                    </p>
                    <p style={{ fontSize: '0.875rem', color: 'var(--gray-500)' }}>
                      {winner.userId?.email}
                    </p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--success)' }}>
                      ${winner.amount.toFixed(2)}
                    </p>
                    <span className={`badge ${
                      winner.status === 'paid' ? 'badge-success' :
                      winner.status === 'verified' ? 'badge-primary' :
                      winner.status === 'rejected' ? 'badge-error' : 'badge-warning'
                    }`}>
                      {winner.status}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '0.75rem', fontSize: '0.875rem' }}>
                  <div>
                    <span style={{ color: 'var(--gray-500)' }}>Match: </span>
                    <span style={{ fontWeight: 600 }}>{winner.matchType}</span>
                  </div>
                  <div>
                    <span style={{ color: 'var(--gray-500)' }}>Draw: </span>
                    <span style={{ fontWeight: 600 }}>{winner.drawId?.month || 'N/A'}</span>
                  </div>
                </div>

                {winner.proofImage && (
                  <div style={{ marginBottom: '0.75rem' }}>
                    <a href={winner.proofImage} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)', fontSize: '0.875rem' }}>
                      View Proof Image →
                    </a>
                  </div>
                )}

                {winner.adminNotes && (
                  <div style={{
                    padding: '0.5rem',
                    background: 'white',
                    borderRadius: '0.5rem',
                    fontSize: '0.875rem',
                    marginBottom: '0.75rem'
                  }}>
                    <strong>Notes:</strong> {winner.adminNotes}
                  </div>
                )}

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {winner.status === 'pending' && (
                    <>
                      <button
                        onClick={() => {
                          const notes = prompt('Optional verification notes:')
                          handleVerify(winner._id, 'verified', notes)
                        }}
                        className="btn btn-success btn-sm"
                      >
                        Verify
                      </button>
                      <button
                        onClick={() => {
                          const notes = prompt('Rejection reason:')
                          if (notes) handleVerify(winner._id, 'rejected', notes)
                        }}
                        className="btn btn-danger btn-sm"
                      >
                        Reject
                      </button>
                    </>
                  )}
                  {winner.status === 'verified' && (
                    <button onClick={() => handlePaid(winner._id)} className="btn btn-success btn-sm">
                      Mark as Paid
                    </button>
                  )}
                </div>
              </div>
            ))}

            {winners.length === 0 && (
              <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--gray-500)' }}>
                No winners found
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminWinners
