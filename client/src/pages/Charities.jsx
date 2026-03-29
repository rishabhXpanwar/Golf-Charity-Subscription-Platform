import { useState, useEffect } from 'react'
import { getCharities } from '../services/charityService'
import { Link } from 'react-router-dom'

function Charities() {
  const [charities, setCharities] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    loadCharities()
  }, [])

  const loadCharities = async () => {
    try {
      const { data } = await getCharities()
      setCharities(data)
    } catch (err) {
      console.error('Failed to load charities')
    } finally {
      setLoading(false)
    }
  }

  const filteredCharities = filter === 'featured' 
    ? charities.filter(c => c.isFeatured)
    : charities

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
        <h1 className="page-title">Our Partner Charities</h1>
        <p className="page-subtitle">Choose a charity to support with your subscription</p>
      </div>

      <div style={{
        display: 'flex',
        justifyContent: 'center',
        gap: '1rem',
        marginBottom: '2rem'
      }}>
        <button
          onClick={() => setFilter('all')}
          className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
        >
          All Charities
        </button>
        <button
          onClick={() => setFilter('featured')}
          className={`btn ${filter === 'featured' ? 'btn-primary' : 'btn-secondary'}`}
        >
          Featured
        </button>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '1.5rem'
      }}>
        {filteredCharities.map(charity => (
          <div key={charity._id} className="card" style={{ overflow: 'hidden' }}>
            {charity.images?.[0] && (
              <div style={{
                height: '200px',
                background: `url(${charity.images[0]}) center/cover`,
                position: 'relative'
              }}>
                {charity.isFeatured && (
                  <span style={{
                    position: 'absolute',
                    top: '1rem',
                    right: '1rem',
                    background: 'var(--gradient-accent)',
                    color: 'white',
                    padding: '0.25rem 0.75rem',
                    borderRadius: '9999px',
                    fontSize: '0.75rem',
                    fontWeight: 600
                  }}>
                    Featured
                  </span>
                )}
              </div>
            )}
            <div style={{ padding: '1.5rem' }}>
              <h3 style={{ fontWeight: 600, marginBottom: '0.5rem' }}>{charity.name}</h3>
              <p style={{ 
                color: 'var(--gray-600)', 
                fontSize: '0.875rem',
                marginBottom: '1rem',
                display: '-webkit-box',
                WebkitLineClamp: 3,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden'
              }}>
                {charity.shortDescription || charity.description}
              </p>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '1rem'
              }}>
                <div>
                  <p style={{ fontSize: '0.75rem', color: 'var(--gray-500)' }}>Donors</p>
                  <p style={{ fontWeight: 600 }}>{charity.donorCount || 0}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontSize: '0.75rem', color: 'var(--gray-500)' }}>Total Donated</p>
                  <p style={{ fontWeight: 600 }}>${(charity.totalDonated || 0).toFixed(2)}</p>
                </div>
              </div>
              <Link 
                to={`/charities/${charity._id}`}
                className="btn btn-primary btn-sm"
                style={{ width: '100%' }}
              >
                Learn More
              </Link>
            </div>
          </div>
        ))}
      </div>

      {filteredCharities.length === 0 && (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--gray-500)' }}>
          No charities found
        </div>
      )}
    </div>
  )
}

export default Charities
