import { useState, useEffect } from 'react'
import { getReports, getAnalytics } from '../../services/adminService'

function AdminReports() {
  const [reports, setReports] = useState(null)
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [reportsRes, analyticsRes] = await Promise.all([
        getReports(),
        getAnalytics()
      ])
      setReports(reportsRes.data)
      setAnalytics(analyticsRes.data)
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
        <h1 className="page-title">Reports & Analytics</h1>
        <p className="page-subtitle">Platform performance metrics</p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '1.5rem',
        marginBottom: '2rem'
      }}>
        <div className="card" style={{ padding: '1.5rem', textAlign: 'center' }}>
          <p style={{ color: 'var(--gray-500)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Total Users</p>
          <p style={{ fontSize: '2.5rem', fontWeight: 700 }}>{reports?.users?.total || 0}</p>
          <p style={{ fontSize: '0.875rem', color: 'var(--success)' }}>
            {reports?.users?.activeSubscribers} active
          </p>
        </div>

        <div className="card" style={{ padding: '1.5rem', textAlign: 'center' }}>
          <p style={{ color: 'var(--gray-500)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Subscription Rate</p>
          <p style={{ fontSize: '2.5rem', fontWeight: 700 }}>{reports?.users?.subscriptionRate}%</p>
        </div>

        <div className="card" style={{ padding: '1.5rem', textAlign: 'center' }}>
          <p style={{ color: 'var(--gray-500)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Total Winners</p>
          <p style={{ fontSize: '2.5rem', fontWeight: 700 }}>{reports?.winners?.total || 0}</p>
        </div>

        <div className="card" style={{ padding: '1.5rem', textAlign: 'center' }}>
          <p style={{ color: 'var(--gray-500)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Prizes Paid</p>
          <p style={{ fontSize: '2.5rem', fontWeight: 700 }}>
            ${reports?.prizes?.totalDistributed?.toFixed(0) || 0}
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="card">
          <div className="card-header">
            <h3 style={{ fontWeight: 600 }}>Subscription Breakdown</h3>
          </div>
          <div className="card-body">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Monthly Subscribers</span>
                <strong>{reports?.users?.monthlySubscribers || 0}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Yearly Subscribers</span>
                <strong>{reports?.users?.yearlySubscribers || 0}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Non-subscribers</span>
                <strong>{(reports?.users?.total || 0) - (reports?.users?.activeSubscribers || 0)}</strong>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 style={{ fontWeight: 600 }}>Winner Status</h3>
          </div>
          <div className="card-body">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Pending Verification</span>
                <strong>{reports?.winners?.pending || 0}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Paid Out</span>
                <strong>{reports?.winners?.paid || 0}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Verified (Awaiting Payment)</span>
                <strong>{(reports?.winners?.total || 0) - (reports?.winners?.paid || 0) - (reports?.winners?.pending || 0)}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      {reports?.charities?.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h3 style={{ fontWeight: 600 }}>Charity Performance</h3>
          </div>
          <div className="card-body">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {reports.charities.map((charity, idx) => (
                <div key={idx} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '1rem',
                  background: 'var(--gray-50)',
                  borderRadius: '0.5rem'
                }}>
                  <div>
                    <p style={{ fontWeight: 600 }}>{charity.charityName}</p>
                    <p style={{ fontSize: '0.875rem', color: 'var(--gray-500)' }}>
                      {charity.donorCount} donors
                    </p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ fontWeight: 600 }}>{charity.avgPercentage.toFixed(0)}% avg</p>
                    <p style={{ fontSize: '0.875rem', color: 'var(--gray-500)' }}>contribution</p>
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

export default AdminReports
