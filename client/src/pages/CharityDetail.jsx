import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getCharity } from '../services/charityService'

function CharityDetail() {
  const { id } = useParams()
  const [charity, setCharity] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadCharity()
  }, [id])

  const loadCharity = async () => {
    try {
      const { data } = await getCharity(id)
      setCharity(data)
    } catch (err) {
      console.error('Failed to load charity')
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

  if (!charity) {
    return (
      <div className="container" style={{ padding: '2rem 0', textAlign: 'center' }}>
        <h2>Charity not found</h2>
        <Link to="/charities" className="btn btn-primary" style={{ marginTop: '1rem' }}>
          Back to Charities
        </Link>
      </div>
    )
  }

  return (
    <div className="container" style={{ padding: '2rem 0' }}>
      <Link to="/charities" style={{ color: 'var(--gray-600)', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
        ← Back to Charities
      </Link>

      <div className="card" style={{ overflow: 'hidden', marginBottom: '2rem' }}>
        {charity.images?.[0] && (
          <div style={{
            height: '300px',
            background: `url(${charity.images[0]}) center/cover`
          }} />
        )}
        <div style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <div>
              <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '0.5rem' }}>{charity.name}</h1>
              {charity.isFeatured && (
                <span className="badge badge-primary">Featured</span>
              )}
            </div>
            <div style={{ textAlign: 'right' }}>
              <p style={{ fontSize: '0.875rem', color: 'var(--gray-500)' }}>Total Donated</p>
              <p style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--success)' }}>
                ${(charity.totalDonated || 0).toFixed(2)}
              </p>
            </div>
          </div>

          <p style={{ color: 'var(--gray-700)', lineHeight: 1.8, marginBottom: '2rem' }}>
            {charity.description}
          </p>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '1.5rem',
            marginBottom: '2rem'
          }}>
            {charity.website && (
              <div>
                <p style={{ fontSize: '0.875rem', color: 'var(--gray-500)', marginBottom: '0.25rem' }}>Website</p>
                <a href={charity.website} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)', fontWeight: 500 }}>
                  Visit Website →
                </a>
              </div>
            )}
            {charity.email && (
              <div>
                <p style={{ fontSize: '0.875rem', color: 'var(--gray-500)', marginBottom: '0.25rem' }}>Email</p>
                <a href={`mailto:${charity.email}`} style={{ color: 'var(--primary)', fontWeight: 500 }}>
                  {charity.email}
                </a>
              </div>
            )}
            {charity.phone && (
              <div>
                <p style={{ fontSize: '0.875rem', color: 'var(--gray-500)', marginBottom: '0.25rem' }}>Phone</p>
                <p style={{ fontWeight: 500 }}>{charity.phone}</p>
              </div>
            )}
          </div>

          <Link to="/register" className="btn btn-primary btn-lg">
            Support This Charity
          </Link>
        </div>
      </div>

      {charity.events?.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h3 style={{ fontWeight: 600 }}>Upcoming Events</h3>
          </div>
          <div className="card-body">
            <div style={{ display: 'grid', gap: '1rem' }}>
              {charity.events.map(event => (
                <div key={event._id} style={{
                  display: 'flex',
                  gap: '1.5rem',
                  padding: '1rem',
                  background: 'var(--gray-50)',
                  borderRadius: '0.75rem'
                }}>
                  {event.image && (
                    <div style={{
                      width: '100px',
                      height: '80px',
                      borderRadius: '0.5rem',
                      background: `url(${event.image}) center/cover`,
                      flexShrink: 0
                    }} />
                  )}
                  <div>
                    <h4 style={{ fontWeight: 600, marginBottom: '0.25rem' }}>{event.title}</h4>
                    <p style={{ color: 'var(--gray-600)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                      {event.description}
                    </p>
                    <div style={{ display: 'flex', gap: '1rem', fontSize: '0.875rem', color: 'var(--gray-500)' }}>
                      {event.date && (
                        <span>📅 {new Date(event.date).toLocaleDateString()}</span>
                      )}
                      {event.location && (
                        <span>📍 {event.location}</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default CharityDetail
