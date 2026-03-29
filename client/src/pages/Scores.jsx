import { useState, useEffect } from 'react'
import { getScores, addScore, updateScore, deleteScore } from '../services/scoreService'

function Scores() {
  const [scores, setScores] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null)
  const [formData, setFormData] = useState({
    score: '',
    date: '',
    courseName: ''
  })

  useEffect(() => {
    loadScores()
  }, [])

  const loadScores = async () => {
    try {
      const { data } = await getScores()
      setScores(data)
    } catch (err) {
      console.error('Failed to load scores')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    const scoreNum = parseInt(formData.score)
    if (scoreNum < 1 || scoreNum > 45) {
      alert('Score must be between 1 and 45')
      return
    }

    try {
      if (editing) {
        const { data } = await updateScore(editing, formData)
        setScores(data)
        setEditing(null)
      } else {
        const { data } = await addScore(formData)
        setScores(data)
      }
      setFormData({ score: '', date: '', courseName: '' })
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save score')
    }
  }

  const handleEdit = (score) => {
    setEditing(score._id)
    setFormData({
      score: score.score.toString(),
      date: new Date(score.date).toISOString().split('T')[0],
      courseName: score.courseName || ''
    })
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this score?')) return
    
    try {
      const { data } = await deleteScore(id)
      setScores(data)
    } catch (err) {
      alert('Failed to delete score')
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
        <h1 className="page-title">My Scores</h1>
        <p className="page-subtitle">Enter your last 5 Stableford scores (1-45)</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
        <div className="card" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontWeight: 600, marginBottom: '1.5rem' }}>
            {editing ? 'Edit Score' : 'Add New Score'}
          </h3>
          
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Score (1-45)</label>
              <input
                type="number"
                className="form-input"
                min="1"
                max="45"
                value={formData.score}
                onChange={(e) => setFormData({ ...formData, score: e.target.value })}
                required
                placeholder="Enter Stableford score"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Date</label>
              <input
                type="date"
                className="form-input"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Course Name (Optional)</label>
              <input
                type="text"
                className="form-input"
                value={formData.courseName}
                onChange={(e) => setFormData({ ...formData, courseName: e.target.value })}
                placeholder="e.g., Augusta National"
              />
            </div>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                {editing ? 'Update Score' : 'Add Score'}
              </button>
              {editing && (
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={() => {
                    setEditing(null)
                    setFormData({ score: '', date: '', courseName: '' })
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 style={{ fontWeight: 600 }}>Your Scores ({scores.length}/5)</h3>
          </div>
          <div className="card-body">
            {scores.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--gray-500)' }}>
                <p style={{ marginBottom: '0.5rem' }}>No scores entered yet</p>
                <p style={{ fontSize: '0.875rem' }}>Add your first score to participate in draws</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {scores.map((score, index) => (
                  <div key={score._id} style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '1rem',
                    background: index === 0 ? 'var(--gradient-primary)' : 'var(--gray-50)',
                    borderRadius: '0.75rem',
                    color: index === 0 ? 'white' : 'inherit'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <div style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '50%',
                        background: index === 0 ? 'rgba(255,255,255,0.2)' : 'var(--gradient-primary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        fontSize: '1.25rem',
                        color: 'white'
                      }}>
                        {score.score}
                      </div>
                      <div>
                        {score.courseName && (
                          <p style={{ fontWeight: 500, marginBottom: '0.25rem' }}>{score.courseName}</p>
                        )}
                        <p style={{ 
                          fontSize: '0.875rem', 
                          color: index === 0 ? 'rgba(255,255,255,0.8)' : 'var(--gray-500)' 
                        }}>
                          {new Date(score.date).toLocaleDateString('en-US', {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric'
                          })}
                        </p>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button 
                        onClick={() => handleEdit(score)}
                        className="btn btn-sm"
                        style={{
                          background: index === 0 ? 'rgba(255,255,255,0.2)' : 'white',
                          color: index === 0 ? 'white' : 'var(--gray-700)',
                          border: index === 0 ? 'none' : '1px solid var(--gray-200)'
                        }}
                      >
                        Edit
                      </button>
                      <button 
                        onClick={() => handleDelete(score._id)}
                        className="btn btn-sm btn-danger"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {scores.length > 0 && scores.length < 5 && (
              <div style={{
                marginTop: '1rem',
                padding: '1rem',
                background: 'rgba(245, 158, 11, 0.1)',
                borderRadius: '0.5rem',
                color: 'var(--warning)',
                fontSize: '0.875rem'
              }}>
                Add {5 - scores.length} more score{5 - scores.length > 1 ? 's' : ''} to maximize your chances!
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Scores
