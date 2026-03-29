import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getReports } from '../../services/adminService'

function AdminDashboard() {
  const [reports, setReports] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadReports()
  }, [])

  const loadReports = async () => {
    try {
      const { data } = await getReports()
      setReports(data)
    } catch (err) {
      console.error('Failed to load reports')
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
      <div className="page-header" style={{ marginBottom: '2rem' }}>
        <h1 className="page-title">Admin Dashboard</h1>
        <p className="page-subtitle">Platform overview and management</p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '1.5rem',
        marginBottom: '2rem'
      }}>
        <div className="card" style={{ padding: '1.5rem' }}>
          <p style={{ color: 'var(--gray-600)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Total Users</p>
          <p style={{ fontSize: '2rem', fontWeight: 700 }}>{reports?.users?.total || 0}</p>
          <p style={{ fontSize: '0.875rem', color: 'var(--success)' }}>
            {reports?.users?.activeSubscribers || 0} active subscribers
          </p>
        </div>

        <div className="card" style={{ padding: '1.5rem' }}>
          <p style={{ color: 'var(--gray-600)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Subscription Rate</p>
          <p style={{ fontSize: '2rem', fontWeight: 700 }}>{reports?.users?.subscriptionRate || 0}%</p>
        </div>

        <div className="card" style={{ padding: '1.5rem' }}>
          <p style={{ color: 'var(--gray-600)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Total Draws</p>
          <p style={{ fontSize: '2rem', fontWeight: 700 }}>{reports?.draws?.total || 0}</p>
        </div>

        <div className="card" style={{ padding: '1.5rem' }}>
          <p style={{ color: 'var(--gray-600)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Prizes Distributed</p>
          <p style={{ fontSize: '2rem', fontWeight: 700 }}>
            ${reports?.prizes?.totalDistributed?.toFixed(2) || '0.00'}
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
        <Link to="/admin/users" className="card" style={{ padding: '1.5rem', textDecoration: 'none' }}>
          <h3 style={{ fontWeight: 600, marginBottom: '0.5rem' }}>User Management</h3>
          <p style={{ color: 'var(--gray-600)', fontSize: '0.875rem' }}>
            Manage users, subscriptions, and scores
          </p>
        </Link>

        <Link to="/admin/draws" className="card" style={{ padding: '1.5rem', textDecoration: 'none' }}>
          <h3 style={{ fontWeight: 600, marginBottom: '0.5rem' }}>Draw Management</h3>
          <p style={{ color: 'var(--gray-600)', fontSize: '0.875rem' }}>
            Configure and run monthly draws
          </p>
        </Link>

        <Link to="/admin/winners" className="card" style={{ padding: '1.5rem', textDecoration: 'none' }}>
          <h3 style={{ fontWeight: 600, marginBottom: '0.5rem' }}>Winner Management</h3>
          <p style={{ color: 'var(--gray-600)', fontSize: '0.875rem' }}>
            Verify submissions and process payouts
          </p>
        </Link>

        <Link to="/admin/charities" className="card" style={{ padding: '1.5rem', textDecoration: 'none' }}>
          <h3 style={{ fontWeight: 600, marginBottom: '0.5rem' }}>Charity Management</h3>
          <p style={{ color: 'var(--gray-600)', fontSize: '0.875rem' }}>
            Add and manage partner charities
          </p>
        </Link>

        <Link to="/admin/reports" className="card" style={{ padding: '1.5rem', textDecoration: 'none' }}>
          <h3 style={{ fontWeight: 600, marginBottom: '0.5rem' }}>Reports & Analytics</h3>
          <p style={{ color: 'var(--gray-600)', fontSize: '0.875rem' }}>
            View detailed analytics and reports
          </p>
        </Link>
      </div>

      {reports?.winners?.byType && (
        <div className="card">
          <div className="card-header">
            <h3 style={{ fontWeight: 600 }}>Winners by Match Type</h3>
          </div>
          <div className="card-body">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
              {Object.entries(reports.winners.byType).map(([type, data]) => (
                <div key={type} style={{ padding: '1rem', background: 'var(--gray-50)', borderRadius: '0.5rem' }}>
                  <p style={{ fontWeight: 600, marginBottom: '0.5rem' }}>{type}</p>
                  <p style={{ fontSize: '1.5rem', fontWeight: 700 }}>{data.count}</p>
                  <p style={{ fontSize: '0.875rem', color: 'var(--success)' }}>
                    ${data.totalAmount.toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminDashboard
