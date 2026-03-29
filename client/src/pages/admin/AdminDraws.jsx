import { useState, useEffect } from 'react'
import { getDraws, runDraw, simulateDraw } from '../../services/drawService'

function AdminDraws() {
  const [draws, setDraws] = useState([])
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)
  const [drawType, setDrawType] = useState('random')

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

  const handleSimulate = async () => {
    if (!confirm('Run a simulation for the current month?')) return
    setProcessing(true)
    try {
      const { data } = await simulateDraw(drawType)
      alert(`Simulation complete!\n\n5-Match: ${data.simulation.fiveMatch}\n4-Match: ${data.simulation.fourMatch}\n3-Match: ${data.simulation.threeMatch}`)
      await loadDraws()
    } catch (err) {
      alert('Failed to run simulation')
    } finally {
      setProcessing(false)
    }
  }

  const handleRunDraw = async () => {
    if (!confirm('Are you sure you want to RUN the draw? This will publish results and cannot be undone!')) return
    setProcessing(true)
    try {
      const { data } = await runDraw(drawType)
      alert(`Draw completed!\n\n5-Match Winners: ${data.winners.fiveMatch}\n4-Match Winners: ${data.winners.fourMatch}\n3-Match Winners: ${data.winners.threeMatch}`)
      await loadDraws()
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to run draw')
    } finally {
      setProcessing(false)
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
        <h1 className="page-title">Draw Management</h1>
        <p className="page-subtitle">Configure and run monthly prize draws</p>
      </div>

      <div className="card" style={{ marginBottom: '2rem', padding: '1.5rem' }}>
        <h3 style={{ fontWeight: 600, marginBottom: '1rem' }}>Run New Draw</h3>
        
        <div style={{ marginBottom: '1.5rem' }}>
          <p style={{ fontSize: '0.875rem', color: 'var(--gray-500)', marginBottom: '0.5rem' }}>Draw Type</p>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
              <input
                type="radio"
                value="random"
                checked={drawType === 'random'}
                onChange={(e) => setDrawType(e.target.value)}
              />
              Random
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
              <input
                type="radio"
                value="algorithmic"
                checked={drawType === 'algorithmic'}
                onChange={(e) => setDrawType(e.target.value)}
              />
              Algorithmic (Weighted)
            </label>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '1rem' }}>
          <button
            onClick={handleSimulate}
            disabled={processing}
            className="btn btn-secondary"
          >
            {processing ? 'Processing...' : 'Run Simulation'}
          </button>
          <button
            onClick={handleRunDraw}
            disabled={processing}
            className="btn btn-danger"
          >
            {processing ? 'Processing...' : 'Run Draw (Publish)'}
          </button>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 style={{ fontWeight: 600 }}>Draw History</h3>
        </div>
        <div className="card-body">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {draws.map(draw => (
              <div key={draw._id} style={{
                padding: '1rem',
                background: 'var(--gray-50)',
                borderRadius: '0.75rem'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <div>
                    <h4 style={{ fontWeight: 600 }}>{draw.month}</h4>
                    <span className={`badge ${draw.status === 'published' ? 'badge-success' : 'badge-warning'}`}>
                      {draw.status}
                    </span>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ fontSize: '0.75rem', color: 'var(--gray-500)' }}>Prize Pool</p>
                    <p style={{ fontWeight: 700 }}>${draw.prizePool?.total?.toFixed(2) || '0.00'}</p>
                  </div>
                </div>

                {draw.winningNumbers?.length > 0 && (
                  <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
                    {draw.winningNumbers.map((num, idx) => (
                      <span key={idx} style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        background: 'var(--gradient-primary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 600,
                        color: 'white',
                        fontSize: '0.875rem'
                      }}>
                        {num}
                      </span>
                    ))}
                  </div>
                )}

                <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.875rem', color: 'var(--gray-500)' }}>
                  <span>Participants: {draw.participantCount || 0}</span>
                  <span>Type: {draw.drawType}</span>
                  {draw.jackpotRollover > 0 && (
                    <span style={{ color: 'var(--error)' }}>
                      Rollover: ${draw.jackpotRollover.toFixed(2)}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminDraws
